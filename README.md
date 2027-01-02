# French → English Transformer from Scratch

A French-to-English translator built from scratch in PyTorch. **Transformer Lab** lets you translate a sentence, open the encoder and decoder, and click a block to see the Python code behind it.

[Quick start](#quick-start-on-windows) · [Model notebook](Transformer_model.ipynb) · [Data preparation](data.ipynb) · [Weight management](WEIGHTS.md)

| French input | English output from the original model |
| --- | --- |
| La vie est belle. | `Life is beautiful .` |
| Je suis heureux. | `I am glad .` |
| Après la pluie, je suis allé chez moi. | `After the rain , I went to my house .` |

## Quick start on Windows

Use **Python 3.8 or newer** and a recent version of **Chrome or Edge**. The launcher uses the Python standard library. You can translate without installing PyTorch or running the training notebook.

1. [Download the project ZIP](https://github.com/monishgowda7/Transformer-fromScratch/archive/refs/heads/main.zip) and extract it.
2. Check `Best_translation_weights.pth` next to `Start.bat`. The full file is about **285 MB** (272 MiB). If the ZIP contains a tiny Git LFS pointer, replace it with the [original checkpoint](https://media.githubusercontent.com/media/monishgowda7/Transformer-fromScratch/587d5d5bc7ef4adb8b6dde7ab2921d8b56df037a/Best_translation_weights.pth).
3. Double-click **Start.bat** and keep the launcher window open.
4. Type `La vie est belle.` in the French box and press **Enter** or click **Translate**. Use **Shift+Enter** for a new line.

The first translation loads the model into memory. Later translations in the same tab reuse it. With the full checkpoint on disk, translation works offline.

<details>
<summary>Clone with Git LFS or run in a browser</summary>

With Git and Git LFS installed, run these commands in PowerShell.

```powershell
git lfs install
git clone https://github.com/monishgowda7/Transformer-fromScratch.git
cd Transformer-fromScratch
git lfs pull
.\Start.bat
```

You can also open `Open-Transformer.html` directly. This mode uses separate browser storage and may download the original weights on first use. A fresh public HTML copy keeps weight changes locked. See the [browser setup guide](transformer-lab/README.md) for local server instructions.

</details>

## Explore the model

Double-click the **Transformer** cylinder, then double-click **Encoder** or **Decoder**. Click a block such as **Masked Self-Attention**, **Feed Forward**, or **Add & Norm** to open its implementation from the notebook.

Try following the first word of a translation. The encoder reads the French tokens. The decoder starts with `[SOS]` and uses cross-attention to read the encoder’s output. Each English token it predicts becomes part of the input for the next step.

```mermaid
flowchart TD
    F["French sentence"] --> B["French BPE tokenizer"]
    B --> E["Encoder · 6 layers"]
    E -->|Context for cross-attention| D["Decoder · 6 layers"]
    P["English tokens so far, starting with SOS"] --> D
    D --> N["Select the highest-scoring next token"]
    N -->|Append token| P
    N -->|EOS or step limit| O["Decode English text"]
```

The diagram illustrates the data flow. The browser runs an ONNX export of the model with the original tokenizers and FP32 weights. Web Workers handle inference and checkpoint processing in the background.

## Model and training

The [PyTorch notebook](Transformer_model.ipynb) implements embeddings, sinusoidal positional encoding, attention, feed-forward networks, residual connections, layer normalization and the output projection.

| Setting | Value |
| --- | --- |
| Trainable parameters | 68,730,496 |
| Encoder / decoder | 6 layers each |
| Attention | 8 heads, 64 dimensions per head |
| Model dimension | 512 |
| Feed-forward network | 512 → 2,048 → 512 with ReLU |
| Tokenization | Separate French and English byte pair encoding (BPE) vocabularies of 16,000 tokens each |
| Training sequences | Padded or truncated to 119 tokens |
| Optimizer | Adam, learning rate 0.0001 |
| Loss | Cross-entropy, ignoring English padding tokens |
| Training configuration | Batch size 64, 10 epochs |
| Inference | Greedy decoding until `[EOS]` or 119 prediction steps |

### Data and evaluation

The [data notebook](data.ipynb) uses **127,085** English–French sentence pairs from the `en-fr` configuration of [Helsinki-NLP/opus_books](https://huggingface.co/datasets/Helsinki-NLP/opus_books). It trains both tokenizers, adds sentence boundaries, pads or truncates the sequences, and splits the pairs using seed 42.

| Training | Validation | Test |
| ---: | ---: | ---: |
| 101,669 | 12,708 | 12,708 |

During training, the decoder receives the English sentence shifted by one token. A causal mask keeps it from seeing future words. At inference time, it uses its own predictions.

**Sample result — 20.76 BLEU.** The saved SacreBLEU evaluation stops after the first test batch of **64 sentences**. A score for the full test set would require running the evaluation loop without its final `break`. Translations can contain errors, including unusual punctuation or changes in meaning.

### Work with the notebooks

For training or experimentation, start Jupyter from a separate working copy of the repository. The data preparation code downloads the dataset, trains tokenizers and writes both tokenizer JSON files when imported.

```bash
python -m pip install jupyterlab torch datasets "tokenizers>=0.22,<1.0" pandas numpy matplotlib sacrebleu
python -m jupyter lab
```

- Open [data.ipynb](data.ipynb) to inspect tokenization, sequence lengths and the dataset split.
- Open [Transformer_model.ipynb](Transformer_model.ipynb) to follow the architecture, training loop, validation and greedy decoding. It imports the data loaders from [data.py](data.py).
- When training your own model, save your checkpoint under a new filename **before** running the cell that loads the original weights.

```python
torch.save(transformer.state_dict(), "my_translation_weights.pth")
```

## Update or restore weights

Translation needs no password. To change weights through the Windows app, run **Set-Owner-Password.bat** once to create your local owner password.

1. Open **Weights**, enter the password and select **Unlock upload**.
2. Choose an FP32 `.pth` state dictionary trained with the same architecture and tokenizer IDs. Click **Apply weights**.
3. Wait for **New weights saved and active**. The app checks all 257 tensors and runs a test translation before switching models.

The launcher saves the active selection in `%LOCALAPPDATA%\TransformerLab\active.model` and reuses it offline after a restart. **Restore original weights** returns to the project checkpoint. Keep your own backups if you want to switch back to an earlier upload.

See [WEIGHTS.md](WEIGHTS.md) for storage details and recovery steps.

---

**Ai used only for frontend**
