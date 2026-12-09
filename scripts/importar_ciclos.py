"""Consolida planilhas públicas de novos ciclos para o site do PCEA-MG."""

import argparse
import gzip
import json
import math
import re
import unicodedata
from datetime import date, datetime
from pathlib import Path

from openpyxl import load_workbook


CICLO = ("Ciclo", "Nome", "Início", "Fim")
EXECUCAO = ("Município", "Ação", "Subação", "Atividade", "Descrição", "Situação",
            "Responsável", "Prazo", "Conclusão", "Fonte")
INDICADORES = ("Abrangência", "Indicador", "Resultado", "Situação", "Fonte",
               "Numerador", "Denominador", "Período")
SITUACOES = {
    "nao iniciado": "NÃO INICIADO",
    "em andamento": "EM ANDAMENTO",
    "concluido": "CONCLUÍDO",
    "em definicao": "EM DEFINIÇÃO",
    "atrasado": "ATRASADO",
}
QUALIFICACOES = {
    "apurado": "Apurado",
    "preliminar": "Preliminar",
    "sem resposta": "Sem resposta",
    "nao aplicavel": "Não aplicável",
    "sem resultado informado": "Sem resultado informado",
}


def texto(valor):
    return "" if valor is None else str(valor).strip()


def chave(valor):
    return "".join(
        c for c in unicodedata.normalize("NFD", texto(valor).casefold())
        if unicodedata.category(c) != "Mn"
    )


def linhas(wb, nome, campos):
    if nome not in wb:
        raise ValueError(f"aba ausente: {nome}")
    sheet = wb[nome]
    primeira = next(sheet.iter_rows(min_row=1, max_row=1, max_col=len(campos)))
    cabecalho = tuple(texto(c.value) for c in primeira)
    if cabecalho != campos:
        raise ValueError(f"aba {nome}: os cabeçalhos devem ser {', '.join(campos)}.")
    for numero, row in enumerate(sheet.iter_rows(min_row=2, max_col=len(campos)), 2):
        if not any(texto(c.value) for c in row):
            continue
        local = f"{nome}, linha {numero}"
        if any(c.data_type == "f" for c in row):
            raise ValueError(f"{local}: cole o resultado da fórmula como valor.")
        yield local, dict(zip(campos, row))


def valor(row, campo):
    return row[campo].value


def campo(row, nome):
    return texto(valor(row, nome))


def exigir(texto_, nome, local):
    if not texto_:
        raise ValueError(f"{local}: preencha {nome}.")
    return texto_


def inteiro(valor_, minimo, maximo, nome, local):
    try:
        if isinstance(valor_, bool):
            raise ValueError
        n = float(valor_)
        if not n.is_integer() or not minimo <= n <= maximo:
            raise ValueError
        return int(n)
    except (ValueError, TypeError):
        raise ValueError(f"{local}: {nome} deve ser um número inteiro de {minimo} a {maximo}.") from None


def data_iso(v, nome, local, permite_ano=False):
    if isinstance(v, datetime):
        return v.date().isoformat()
    if isinstance(v, date):
        return v.isoformat()
    s = texto(v)
    if not s:
        return ""
    if permite_ano and re.fullmatch(r"20\d\d", s):
        return s
    for formato in ("%Y-%m-%d", "%d/%m/%Y"):
        try:
            return datetime.strptime(s, formato).date().isoformat()
        except ValueError:
            pass
    raise ValueError(f"{local}: informe {nome} como uma data válida" + (" ou ano." if permite_ano else "."))


def numero(cell, nome, local, percentual=False):
    v = cell.value
    if v is None or texto(v) == "":
        return None
    try:
        if isinstance(v, bool):
            raise ValueError
        if isinstance(v, str):
            if v.strip().endswith("%") and not percentual:
                raise ValueError
            n = float(v.strip().removesuffix("%").replace(",", "."))
        else:
            n = float(v)
            if percentual and "%" in cell.number_format:
                n *= 100
        if not math.isfinite(n):
            raise ValueError
        return n
    except (ValueError, TypeError):
        raise ValueError(f"{local}: {nome} deve ser numérico.") from None


def escolha(v, opcoes, nome, local):
    if chave(v) not in opcoes:
        raise ValueError(f"{local}: confira a opção em {nome} ({v or 'vazio'}).")
    return opcoes[chave(v)]


def ler_ciclo(wb):
    registros = list(linhas(wb, "Ciclo", CICLO))
    if len(registros) != 1:
        raise ValueError("aba Ciclo: use uma única linha para identificar o ciclo.")
    local, row = registros[0]
    n = inteiro(valor(row, "Ciclo"), 4, 999, "Ciclo", local)
    inicio = exigir(data_iso(valor(row, "Início"), "Início", local), "Início", local)
    fim = exigir(data_iso(valor(row, "Fim"), "Fim", local), "Fim", local)
    if fim < inicio:
        raise ValueError(f"{local}: o fim deve ocorrer a partir da data de início.")
    return {"id": n, "nome": campo(row, "Nome") or "Acompanhamento",
            "inicio": inicio, "fim": fim}


def ler_execucao(wb, ciclo, municipios, aliases):
    itens, atividades = {}, {}
    for local, row in linhas(wb, "Execução", EXECUCAO):
        municipio = escolha(campo(row, "Município"), aliases, "Município", local)
        acao = inteiro(valor(row, "Ação"), 1, 10, "Ação", local)
        sub = campo(row, "Subação")
        seq = campo(row, "Atividade").lower()
        if sub and (not re.fullmatch(r"\d{1,2}\.\d+(?:\.\d+)*", sub) or int(sub.split(".")[0]) != acao):
            raise ValueError(f"{local}: preencha Subação como {acao}.1 ou deixe vazio para a ação.")
        if seq and not re.fullmatch(r"[1-9]\d*[a-z]?", seq):
            raise ValueError(f"{local}: use um número de atividade como 1 ou 1a.")
        descricao = exigir(campo(row, "Descrição"), "Descrição", local)
        situacao = escolha(campo(row, "Situação"), SITUACOES, "Situação", local)
        previsto = data_iso(valor(row, "Prazo"), "Prazo", local, permite_ano=True)
        real = data_iso(valor(row, "Conclusão"), "Conclusão", local)
        base_id = f"{ciclo}|{municipio}|{acao}"
        item_id = f"{base_id}|{sub or 'acao'}"
        registro_id = f"{item_id}|atv-{seq}" if seq else item_id
        comum = {"id": registro_id, "item_id": item_id, "ciclo": ciclo,
                 "municipio_id": municipio, "municipio": municipios[municipio],
                 "acao_id": acao, "item": f"Subação {sub}" if sub else f"Ação {acao}",
                 "tipo": "Subação" if sub else "Ação",
                 "responsavel": campo(row, "Responsável"), "previsto": previsto, "real": real,
                 "arquivo": campo(row, "Fonte") or f"Planilha do {ciclo}º ciclo"}
        if seq:
            conjunto = atividades
            comum.update(kind="atividade", atividade_id=registro_id, atividade=descricao,
                         rotulo_atividade=f"Atividade {seq}", situacao=situacao)
            parent_id = item_id
        else:
            conjunto = itens
            comum.update(kind="item", nome=descricao, situacao_item=situacao)
            parent_id = f"{base_id}|acao" if sub else None
        if registro_id in conjunto:
            raise ValueError(f"{local}: registro repetido para o município, ação, subação e atividade.")
        conjunto[registro_id] = (comum, parent_id, local)
    for reg, parent_id, local in [*itens.values(), *atividades.values()]:
        if parent_id and parent_id not in itens:
            raise ValueError(f"{local}: cadastre também a linha da ação ou subação correspondente.")
        if reg["kind"] == "atividade":
            parent = itens[parent_id][0]
            reg["nome"] = parent["nome"]
            if not reg["responsavel"]:
                reg["responsavel"] = parent["responsavel"]
    return [reg for reg, _, _ in [*itens.values(), *atividades.values()]]


def ler_indicadores(wb, ciclo, municipios, aliases, catalogo):
    atores = {**aliases, chave("SEMAD-MG"): "SEMAD-MG", chave("FEAM"): "FEAM"}
    existentes = {}
    for local, row in linhas(wb, "Indicadores", INDICADORES):
        ator = escolha(campo(row, "Abrangência"), atores, "Abrangência", local)
        codigo = campo(row, "Indicador").upper()
        if codigo not in catalogo:
            raise ValueError(f"{local}: selecione um código de indicador do modelo.")
        cat = catalogo[codigo]
        estadual = cat["nivel_apuracao"] == "Estadual"
        if (estadual and ator != "SEMAD-MG") or (not estadual and ator not in municipios and not (ator == "FEAM" and codigo == "A4_FISC")):
            raise ValueError(f"{local}: {ator} não é a abrangência de {codigo}.")
        resultado = numero(row["Resultado"], "Resultado", local, percentual=cat["unidade"] == "%")
        n = numero(row["Numerador"], "Numerador", local)
        d = numero(row["Denominador"], "Denominador", local)
        if (n is None) != (d is None) or (n is not None and (n < 0 or d <= 0)):
            raise ValueError(f"{local}: informe numerador e denominador em conjunto, com denominador positivo.")
        situacao = campo(row, "Situação") or ("Apurado" if resultado is not None else "Sem resultado informado")
        qualificacao = escolha(situacao, QUALIFICACOES, "Situação", local)
        if (resultado is None) == (qualificacao in ("Apurado", "Preliminar")):
            raise ValueError(f"{local}: o resultado e a situação da apuração precisam ser compatíveis.")
        id_ = f'{ciclo["id"]}|{ator}|{codigo}'
        if id_ in existentes:
            raise ValueError(f"{local}: já existe uma linha para esse indicador e abrangência.")
        existentes[id_] = {
            "id": id_, "ciclo": ciclo["id"], "kind": "indicador", "municipio_id": ator,
            "municipio": municipios.get(ator, ator), "entidade_apuradora": municipios.get(ator, ator),
            "acao_id": int(cat["acao"].split()[-1]), "codigo": codigo,
            "indicador": cat["indicador"], "unidade": cat["unidade"], "valor": resultado,
            "numerador": n, "denominador": d, "qualificacao": qualificacao,
            "periodo": campo(row, "Período") or f'{ciclo["inicio"]} a {ciclo["fim"]}',
            "arquivo": campo(row, "Fonte") or f'Planilha do {ciclo["id"]}º ciclo',
        }
    return list(existentes.values())


def consolidar(entrada, base):
    municipios = base["municipios"]
    aliases = {chave(s): k for k, nome in municipios.items() for s in (k, nome)}
    catalogo = {c["codigo_indicador"]: c for c in base["catalogo"]}
    ciclos, registros = {}, []
    for arquivo in sorted(entrada.glob("*.xlsx")):
        try:
            wb = load_workbook(arquivo, read_only=True, data_only=False)
            try:
                ciclo = ler_ciclo(wb)
                id_ = ciclo["id"]
                if id_ in ciclos:
                    raise ValueError(f"há mais de uma planilha para o ciclo {id_}.")
                linhas_ciclo = ler_execucao(wb, id_, municipios, aliases)
                linhas_ciclo += ler_indicadores(wb, ciclo, municipios, aliases, catalogo)
                if not linhas_ciclo:
                    raise ValueError("preencha pelo menos uma linha em Execução ou Indicadores.")
                ciclos[id_] = ciclo
                registros.extend(linhas_ciclo)
            finally:
                wb.close()
        except (OSError, ValueError) as exc:
            raise SystemExit(f"{arquivo.name}: {exc}") from exc
    return {"ciclos": sorted(ciclos.values(), key=lambda c: c["id"]), "registros": registros}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--entrada", type=Path, default=Path("ciclos"))
    parser.add_argument("--base", type=Path, default=Path("dados.json.gz"))
    parser.add_argument("--saida", type=Path, required=True)
    args = parser.parse_args()
    with gzip.open(args.base, "rt", encoding="utf-8") as file:
        base = json.load(file)
    resultado = consolidar(args.entrada, base)
    args.saida.parent.mkdir(parents=True, exist_ok=True)
    args.saida.write_text(json.dumps(resultado, ensure_ascii=False, allow_nan=False) + "\n", encoding="utf-8")
    print(f"{len(resultado['ciclos'])} ciclo(s), {len(resultado['registros'])} registro(s) importados.")


if __name__ == "__main__":
    main()
