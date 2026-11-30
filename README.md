# SLAR_GD: gene–disease candidate ranking explorer

Website and complete precomputed candidate rankings for the full **SLAR_GD** model.

- Repository: https://github.com/Hechen-cc/SLAR-GDA
- GitHub Pages address: https://hechen-cc.github.io/SLAR-GDA/
- Disease identifiers: **13,074**
- Gene catalog: **8,947** symbols
- Candidate records: **116,842,258**

The Pages address becomes available after the repository's first successful Pages deployment.

## What the website provides

Search diseases by name, available alias or CUI, and query every candidate in the saved full-model ranking. Page sizes of 20, 50 and 100 control display only. Advanced search supports gene symbols, model-score groups, score ranges and original-rank ranges. Rankings, score profiles and disease–candidate maps share the same filters. CSV downloads include all matching pages or the complete disease ranking.

Default score groups are high (score ≥ 0.7), medium (0.3 ≤ score < 0.7), and low (score < 0.3). The boundaries can be changed. These groups describe model scores, not validated biological association strengths or calibrated causal probabilities.

## What the four downloads contain

| Website download | File | Contents |
| --- | --- | --- |
| Result file index | [`web/data/full-index.json`](web/data/full-index.json) | Disease identifiers, candidate counts, block file locations, byte ranges and SHA-256 checksums. It is an index, rather than a CSV of all scores. |
| Gene and disease catalog | [`web/data/catalog.json`](web/data/catalog.json) | Gene symbols, disease CUIs, available names and aliases, and per-disease candidate counts. |
| Python reader | [`web/data/read_results.py`](web/data/read_results.py) | A companion program that downloads the result blocks, verifies checksums and exports disease rankings to CSV. |
| Data guide | [`web/data/README.txt`](web/data/README.txt) | File format, score interpretation, download commands and the liver-case identity note. |

The actual candidate ranks and scores are in the **103 losslessly compressed result blocks** under [`web/data/blocks/`](web/data/blocks/), totaling **220,947,742 bytes**. The index and reader access these blocks. A complete repository ZIP includes the website and all result blocks.

## Data provenance and scope

The result branch is **`hgb_lore_sirer_rank256`**, from model version **`sirer-rank256-30-v1`**. Results originate from the study's frozen `metadata.json`, `scores.npy` and `ranks.npy`; scores and original ranks are preserved. No model is retrained or evaluated by the website. No ablation predictions are mixed into the result collection.

Gene symbols and disease CUIs are aligned directly to the saved result metadata. Display names and aliases use the project's existing Disease Ontology snapshot and CUI name mappings. The lung, gastric and liver case labels follow the manuscript; original ontology names remain in the catalog. Data artifact fingerprints are recorded in [`web/data/provenance.json`](web/data/provenance.json).

This repository publishes **candidate prediction results and their lookup metadata**. Original training matrices, literature embeddings, relationship statements, model weights and private hospital records are not included.

In the liver case, FPEVF retains its original rank and the note that its discontinued record was replaced by DEPDC5, already baseline-known. This record is not presented as a new unknown association.

## Download CSV results

Install Python 3 and the Brotli decoder:

```bash
python -m pip install Brotli
```

Download `web/data/read_results.py`, then run:

```bash
python read_results.py --disease C0007120 --output lung.csv
python read_results.py --all --output slar_gd_results
```

The first command exports one disease. The second exports one CSV per disease across the entire collection. Full CSV results can occupy several GB.

## Local preview and verification

```bash
python tools/check_release.py
python serve.py
```

Open `http://127.0.0.1:8766/SLAR-GDA/`. The preview uses the same project subpath as GitHub Pages. It does not run a model server.

## Publish on GitHub Pages

After uploading the repository contents, open **Settings → Pages → Build and deployment → Source → GitHub Actions**. The included [Pages workflow](.github/workflows/pages.yml) checks the result files and publishes `web/` on pushes to `main`. If this setting is selected after the first push, run **Actions → Publish SLAR_GD website → Run workflow** once.

## Third-party components

The website includes brotli-wasm 3.0.0, its Apache-2.0 license and adaptation notice under `web/assets/vendor/brotli/`. Local fonts retain their bundled OFL license under `web/assets/fonts/`. The application loads these assets locally without a runtime CDN.
