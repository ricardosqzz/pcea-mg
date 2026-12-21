"""Confere a leitura do modelo sem incluir uma apuração fictícia no site."""
import gzip
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET
from zipfile import ZipFile

from importar_ciclos import consolidar


def simular(modelo, destino):
    ns = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
    with ZipFile(modelo) as origem, ZipFile(destino, "w") as copia:
        for arquivo in origem.namelist():
            conteudo = origem.read(arquivo)
            if arquivo == "xl/worksheets/sheet2.xml":
                aba = ET.fromstring(conteudo)
                for celula, valor in (("F2", "1"), ("G2", "2"), ("C3", "0")):
                    el = aba.find(f".//{ns}c[@r='{celula}']")
                    el.set("t", "n")
                    ET.SubElement(el, ns + "v").text = valor
                conteudo = ET.tostring(aba, encoding="utf-8")
            copia.writestr(arquivo, conteudo)


def verificar():
    raiz = Path(__file__).resolve().parents[1]
    base = json.loads(gzip.decompress((raiz / "dados.json.gz").read_bytes()))
    anterior = json.dumps(base)
    with TemporaryDirectory() as tmp:
        pasta = Path(tmp)
        simular(raiz / "modelo-ciclo.xlsx", pasta / "ciclo-04.xlsx")
        dados = consolidar(pasta, base)
    ciclo, = dados["ciclos"]
    assert (ciclo["id"], ciclo["inicio"], ciclo["fim"]) == (4, "2026-10-01", "2026-12-31")
    linhas = dados["registros"]
    assert len({r["id"] for r in linhas}) == len(linhas)
    assert sum(r["kind"] == "item" for r in linhas) == 195
    assert sum(r["kind"] == "atividade" for r in linhas) == 821
    apuracoes = [r for r in linhas if r["kind"] == "indicador"]
    assert len(apuracoes) == 84
    assert sum(r["qualificacao"] != "Não aplicável" for r in apuracoes) == 80
    assert [r["valor"] for r in apuracoes if r["valor"] is not None and r["codigo"] != "A3_MANUAL"] == [50, 0]
    manual, = [r for r in apuracoes if r["codigo"] == "A3_MANUAL"]
    assert (manual["numerador"], manual["denominador"], manual["valor"]) == (14, 14, 100)
    assert next(r for r in base["indic"] if r["codigo"] == "A3_MANUAL")["numerador"] == 5
    a3 = [r for r in linhas if r["acao_id"] == 3 and r["kind"] == "item"]
    assert len(a3) == 8 and all(r["situacao_item"] == "CONCLUÍDO" and r["real"] == "2026-11-30" for r in a3)
    atividades = [r for r in linhas if r["acao_id"] == 3 and r["kind"] == "atividade"]
    assert len(atividades) == 32 and all(r["situacao"] == "CONCLUÍDO" for r in atividades)
    assert sum(r["real"] == "2026-10-31" for r in atividades) == 8
    assert sum(r["real"] == "2026-11-30" for r in atividades) == 8
    assert json.dumps(base) == anterior
    print("Modelo do 4º ciclo validado em pasta temporária. Histórico preservado.")


if __name__ == "__main__":
    verificar()
