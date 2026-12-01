SLAR_GD - complete frozen full-model candidate results

13,074 diseases; 8,947 genes in the catalog; 116,842,258 candidate pairs.
Only the final hgb_lore_sirer_rank256 model branch is included in blocks/.
The model version is sirer-rank256-30-v1. No model inference is run by this website.
Benchmark-known associations are excluded for each disease. Original saved ranks
and float32 scores are retained without reranking, quantization, or truncation.

Use the website to export a complete disease CSV or all matching filtered rows.
For bulk access, download read_results.py (Python 3; install the Brotli package):
  python -m pip install Brotli
  python read_results.py --disease C0007120 --output lung.csv
  python read_results.py --all --output slar_gd_results
The second command retrieves all diseases as separate CSV files. Complete CSV
results can occupy several GB. full-index.json lists each disease record with its block, byte offset, size and
SHA-256 checksum, as well as the size and checksum of all blocks. catalog.json provides gene symbols,
disease labels, aliases, and the original mapped ontology names.

Default website score bands: high >= 0.7; medium >= 0.3 and < 0.7; low < 0.3.
These are adjustable score filters, not clinically validated association strengths
or calibrated causal probabilities. Thresholds do not change model scores/ranks.

Result blocks: 103 files in blocks/, with at most 128 diseases per block.
Each .slar.br file uses lossless Brotli compression. After decompression:
  8 bytes: ASCII magic SLARB001
  uint32: number of disease records (1-128)
  For each record, three uint32 values: disease catalog index, byte offset, length
  Remaining bytes: the concatenated SLARF001 disease records described below
Offsets refer to absolute byte positions in the decompressed block.
The website extracts and downloads one disease as an uncompressed .slar file.
The Python reader verifies the compressed block and extracted record checksums.
No raw model weights or patient records are included.

Binary format SLARF001 (little-endian; downloaded .slar files are uncompressed):
  8 bytes: ASCII magic SLARF001
  uint32: candidate count N
  uint32: gene catalog size (8,947)
  N uint16 values: zero-based indices into catalog.genes, in saved rank order
  N unsigned LEB128 integers: float32 bit differences
The first integer is the first positive float32 score's uint32 bit pattern.
Each subsequent integer is the previous bit pattern minus the next bit pattern.
Scores are monotonically non-increasing; original rank is array position + 1.
The decoder preserves every float32 bit. See read_results.py and data-reader.js.

Liver case C2239176: FPEVF remains at its original rank. Its discontinued Gene
record was replaced by DEPDC5, which was already baseline-known. The CSV annotation
identifies it; this record must not be counted as a new unknown association.

Disease labels in the three manuscript cases follow the manuscript; original
ontology labels are retained in catalog.ontologyName. Gene indices in the binary
files are catalog positions, not NCBI Gene identifiers. External database links
are searches and do not themselves establish evidence for a candidate.

GitHub repository: https://github.com/Hechen-cc/SLAR_GD
GitHub Pages: https://hechen-cc.github.io/SLAR_GD/
Source provenance and artifact fingerprints: provenance.json
This download contains prediction results, not the full original training datasets.


Bidirectional search: choose Disease to query candidate genes, or Gene to query candidate diseases. Both views use the same saved pair scores. Gene-oriented ranks order these scores descending with stable disease-catalog ties; disease_gene_rank preserves the original within-disease gene rank. No model is trained or called during indexing.

Export diseases for a gene: python read_results.py --gene TP53 --output TP53_diseases.csv
The additional gene-index.json references 140 lossless gene-blocks, verified against all 116,842,258 original candidate scores. Score distributions are histograms of the complete filtered result set; the log count toggle changes the count axis only, never the model score.
