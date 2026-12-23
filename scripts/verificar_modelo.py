"""Confere a leitura do modelo sem incluir uma apuração fictícia no site."""
import gzip
import json
from pathlib import Path
from shutil import copyfile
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
        modelo = raiz / "modelo-ciclo.xlsx"
        destino = pasta / "ciclo-04.xlsx"
        copyfile(modelo, destino)
        parcial = consolidar(pasta, base)
        simular(modelo, destino)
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
    # Além dos dados reais, a simulação confirma que um percentual e um zero são importados.
    preenchidos = {(r["codigo"], r["municipio_id"]): r["valor"] for r in parcial["registros"]
                   if r["kind"] == "indicador" and r["valor"] is not None}
    assert preenchidos == {("A3_MANUAL", "SEMAD-MG"): 100, ("A5_INV_VEIC", "SEMAD-MG"): 50,
                           ("A8_EDAMB", "BETIM"): 132 - 88}
    assert {(r["codigo"], r["municipio_id"]): r["valor"] for r in apuracoes if r["valor"] is not None} == {
        **preenchidos, ("A1_INV", "BH"): 50, ("A1_INV", "BETIM"): 0}
    assert ciclo["metaA5"] == {"n": 3, "d": 3}
    betim = ciclo["fiscalizacao"]["BETIM"]
    assert betim["local"] == {"n": 2, "d": 11, "vs": [0, 2, 0]}
    assert betim["estadual"] == {"n": 2, "d": 11}
    inventario, = [r for r in apuracoes if r["codigo"] == "A5_INV_VEIC"]
    assert (inventario["numerador"], inventario["denominador"]) == (4, 8)
    itens = [r for r in linhas if r["kind"] == "item"]
    assert sum(r["situacao_item"] == "CONCLUÍDO" for r in itens) == 27
    assert sum("atraso" in r.get("observacao", "") for r in itens) == 2
    manual, = [r for r in apuracoes if r["codigo"] == "A3_MANUAL"]
    assert (manual["numerador"], manual["denominador"], manual["valor"]) == (14, 14, 100)
    assert next(r for r in base["indic"] if r["codigo"] == "A3_MANUAL")["numerador"] == 5
    # As entregas de novembro não alteram o fechamento de setembro.
    setembro, = [r for r in base["indic"] if r["codigo"] == "A5_INV_VEIC"]
    novembro = base["complementoA5"]
    assert (setembro["numerador"], setembro["denominador"], setembro["valor"]) == (2, 8, 25)
    assert setembro["metaAnual"] == {"n": 1, "d": 3}
    assert (novembro["numerador"], novembro["denominador"], novembro["valor"]) == (4, 8, 50)
    assert novembro["metaAnual"] == {"n": 3, "d": 3}
    series = [r for r in base["indic"] if r.get("ar")]
    assert len(series) == 20
    for registro in series:
        ar = registro["ar"]
        valores = ar["anuais"].values()
        media = sum(valores) / len(valores)
        assert abs(media - ar["concentracao"]) < 1e-6
        assert abs(100 * (media - ar["pf"]) / media - registro["valor"]) < 1e-6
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
