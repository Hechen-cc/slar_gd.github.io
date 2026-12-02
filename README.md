# SLAR_GD: gene–disease candidate ranking explorer

Website and complete precomputed candidate rankings for the full **SLAR_GD** model.

- Repository: https://github.com/Hechen-cc/SLAR_GD
- GitHub Pages address: https://hechen-cc.github.io/SLAR_GD/
- Disease identifiers: **13,074**
- Gene catalog: **8,947** symbols
- Candidate records: **116,842,258**

The included GitHub Actions workflow deploys this website from the main branch.

## What the website provides

Choose Disease to search by name, available alias or CUI and rank candidate genes. Choose Gene to search symbols and browse candidate diseases using the same original pair scores. Both directions query every candidate in the saved full-model results. Page sizes of 20, 50 and 100 control display only. Advanced search supports gene symbols, model-score groups, score ranges and original-rank ranges. Rankings, score distributions and gene–disease candidate maps share the same filters. CSV downloads include all matching pages or the complete disease ranking.

Default score groups are high (score ≥ 0.7), medium (0.3 ≤ score < 0.7), and low (score < 0.3). The boundaries can be changed. These groups describe model scores, not validated biological association strengths or calibrated causal probabilities.

## What the four downloads contain

| Website download | File | Contents |
| --- | --- | --- |
| Result file index | [`web/data/full-index.json`](web/data/full-index.json) | Disease identifiers, candidate counts, block file locations, byte ranges and SHA-256 checksums. It is an index, rather than a CSV of all scores. |
| Gene and disease catalog | [`web/data/catalog.json`](web/data/catalog.json) | Gene symbols, disease CUIs, available names and aliases, and per-disease candidate counts. |
| Python reader | [`web/data/read_results.py`](web/data/read_results.py) | A companion program that downloads the result blocks, verifies checksums and exports disease rankings to CSV. |
| Data guide | [`web/data/README.txt`](web/data/README.txt) | File format, score interpretation, download commands and the liver-case identity note. |

The actual candidate ranks and scores are in the **103 losslessly compressed disease result blocks** under [`web/data/blocks/`](web/data/blocks/), totaling **220,947,742 bytes**. A further **140 gene-oriented blocks** (443,577,208 bytes), generated from these public data during deployment and served on the website, enable fast reverse searches and preserve the original within-disease rank. The index and reader access these blocks. A repository ZIP includes the complete original scores and the code to rebuild reverse lookup files. To generate them locally, install numpy==2.4.4 and Brotli==1.2.0, then run `python tools/package_gene_results.py --from-public-blocks --verify-index`. The build verifies every generated block against the tracked index.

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
python -m pip install numpy==2.4.4 Brotli==1.2.0
python tools/package_gene_results.py --from-public-blocks --verify-index
python tools/check_release.py
python serve.py
```

Open `http://127.0.0.1:8766/SLAR_GD/`. The preview uses the same project subpath as GitHub Pages. It does not run a model server.

## Publish on GitHub Pages

After uploading the repository contents, open **Settings → Pages → Build and deployment → Source → GitHub Actions**. The included [Pages workflow](.github/workflows/pages.yml) checks the result files and publishes `web/` on pushes to `main`. If this setting is selected after the first push, run **Actions → Publish SLAR_GD website → Run workflow** once.

## Third-party components

The website includes brotli-wasm 3.0.0, its Apache-2.0 license and adaptation notice under `web/assets/vendor/brotli/`. Local fonts retain their bundled OFL license under `web/assets/fonts/`. The application loads these assets locally without a runtime CDN.


Bidirectional search: choose Disease to query candidate genes, or Gene to query candidate diseases. Both views use the same saved pair scores. Gene-oriented ranks order these scores descending with stable disease-catalog ties; disease_gene_rank preserves the original within-disease gene rank. No model is trained or called during indexing.

Export diseases for a gene: python read_results.py --gene TP53 --output TP53_diseases.csv
The additional gene-index.json references 140 lossless gene-blocks, verified against all 116,842,258 original candidate scores. Score distributions are histograms of the complete filtered result set; the log count toggle changes the count axis only, never the model score.


## High-score charts and biological context

The score histogram includes matching candidates scoring at least 0.80, in descending intervals from 0.99–1.00 to 0.80–0.81. This chart scope does not filter or alter the underlying full rankings. The Top-10 line uses a labeled local score axis, with a full 0–1 option. Hover or keyboard-focus a point for gene identity, type, chromosomal location, a short NCBI function excerpt, and pair-specific reviewed literature where available; select a point to retain linked details.

`web/data/annotations.json` includes 8,862 unambiguous human NCBI Gene mappings (8,017 function previews) and the manuscript’s 60 reviewed cancer candidate pairs. Of these, 55 had eligible direct literature support; technical-reference use, limited observations and known alias records retain their distinct categories. General gene annotation is not presented as disease-specific experimental validation. These annotations never change model scores. The source builder is an optional author-side tool; CI deploys the saved annotation snapshot without calling external annotation APIs.


Reverse-query disease cards show the candidate disease as the primary identity: disease name, CUI, available catalog aliases, pair score, candidate disease rank and the original gene rank within that disease. The selected gene is query context. Gene type, chromosomal location and function remain in disease-to-gene candidate cards. Axis labels and native/exported point titles identify the individual diseases; the disease line scrolls horizontally on narrow screens.

### Disease overviews and association evidence

`web/data/disease-annotations.json` adds 2,306 general disease/phenotype definitions: 1,574 from the project's Disease Ontology release 2026-08-31 (CC0-1.0), and 732 NCI definitions distributed by NCBI MedGen, retrieved 2026-12-02 (CC BY 4.0). NCI Thesaurus is produced by the Enterprise Vocabulary Services group, National Cancer Institute; [terms of use](https://evs.nci.nih.gov/ftp1/NCI_Thesaurus/ThesaurusTermsofUse.htm). Individual cards credit the source, and the snapshot records release information and input checksums. Previews may be shortened with an ellipsis; definitions are otherwise unmodified. Only exact CUI matches are used. NCI definitions take priority for their descriptive wording; unambiguous Disease Ontology definitions fill gaps. Ambiguous ontology matches and other MedGen definition sources are omitted. Author-side regeneration uses `python tools/build_disease_annotations.py`; deployments use the committed snapshot without external API calls.

The overview describes the disease or phenotype itself. The separate **Gene–disease association evidence** section names the selected gene and disease in both query directions and draws only on the existing reviewed pair records. A missing review is displayed as unreviewed, rather than as a negative association. The expanded side panel displays each candidate title, score, rank and source-action bar once. Hover cards retain these fields so they can be read independently.
