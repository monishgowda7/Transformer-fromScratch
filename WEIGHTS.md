# Local Transformer weights

Extract the project and double-click **Start.bat**. When Python 3.8 or newer is available, the launcher opens Transformer Lab on your computer and stores model updates under `%LOCALAPPDATA%\TransformerLab\active.model`. Keep the launcher window open while you translate. No package installation or website account is required.

1. Click **Weights** at the top.
2. Select the new **.pth** file from your computer. Use an FP32 state dictionary from the same Transformer and tokenizers, saved with `torch.save(model.state_dict(), "better.pth")`.
3. Enter the owner password and select **Apply weights**. On a fresh copy from public GitHub, set and confirm your own local password with your first successful update.
4. Once you see **New weights saved and active**, click **Done**. Translate as usual. Launch the same way next time to reuse the saved model.

The app checks all 257 tensors and tests a translation before saving. A wrong password, invalid checkpoint or failed write leaves the previous saved model in place. It switches to the selected file without scoring training quality. Keep your source .pth as a backup. To switch back manually, select **Restore original weights** and enter your password.

The Windows launcher keeps the saved model when you close the browser, restart the laptop or download a newer version of the project. The original model is fetched from GitHub if needed. A small Git LFS pointer in a source ZIP is not the full checkpoint.

## Opening the HTML directly

Double-clicking Open-Transformer.html also works, including on systems without Python. This mode keeps its own copy in browser storage. Use the same browser profile and file location. Clearing site data, using a private window or running out of browser storage can remove or prevent a browser-only save. Use Start.bat with Python for storage independent of the browser.

The password protects changes through the app. Keep your Windows account and files private. Anyone who controls the files can modify or remove them. Keep personal checkpoints and password settings out of public commits.
