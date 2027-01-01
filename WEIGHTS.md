# Local Transformer weights

Extract the project and double-click **Start.bat**. When Python 3.8 or newer is available, the launcher opens Transformer Lab on your computer and stores model updates under `%LOCALAPPDATA%\TransformerLab\active.model`. Keep the launcher window open while you translate. No package installation or website account is required.

## Translating offline

Keep the original **Best_translation_weights.pth** (285,268,020 bytes) in the same folder as **Start.bat**. The launcher checks the file against the original model's SHA-256 digest. Open **Weights** to confirm **Original in project folder**. You can translate immediately without signing in or selecting a file.

1. A model you saved through **Apply weights** takes priority, even after a restart.
2. Otherwise, the launcher uses the verified original from the project folder. **Restore original weights** returns to this option.
3. If the original is missing or fails verification, the app checks the browser cache and then tries GitHub. Some GitHub ZIPs contain only a small Git LFS pointer. For offline use, replace that pointer with the [full original file](https://media.githubusercontent.com/media/monishgowda7/Transformer-fromScratch/587d5d5bc7ef4adb8b6dde7ab2921d8b56df037a/Best_translation_weights.pth).

The first translation in a new tab loads the model into memory. Further translations reuse it. Keep newly trained checkpoints separate and apply them through **Weights**.

## Changing weights

On a fresh GitHub copy, double-click **Set-Owner-Password.bat** once on your Windows account. Choose and confirm a private password in the terminal. To change an existing password, run the same file and enter your current password first. Enter the new password twice, then reopen **Weights**. This keeps your saved model in place. The GitHub repository contains no preset password.

1. Open **Weights**, enter your owner password and click **Unlock upload**.
2. Choose your **.pth** file and select **Apply weights**. Use an FP32 state dictionary from the same Transformer and tokenizers, saved with `torch.save(model.state_dict(), "better.pth")`.
3. After **New weights saved and active**, select **Done**. Closing or cancelling the dialog locks the controls again. An unused file picker locks after two minutes.

The launcher keeps the owner settings in `%LOCALAPPDATA%\TransformerLab\owner.json`. A private build uses its own preset and provisions this local setting when missing. Older saved weights still translate offline. If you only have a password from an older upload, use it in **Set-Owner-Password.bat** to confirm ownership and set your local password. The launcher no longer uses a password embedded in a model to authorize changes through the interface. New uploads store the model separately from your owner settings.

The app checks all 257 tensors and tests a translation before saving. A wrong password, invalid checkpoint or failed write leaves the previous saved model in place. It switches to the selected file without scoring training quality. Keep your source .pth as a backup. To switch back manually, select **Restore original weights** and enter your password.

The Windows launcher keeps the saved model when you close the browser, restart the laptop or download a newer version of the project.

## Opening the HTML directly

Double-clicking Open-Transformer.html also works, including on systems without Python. This mode cannot open the project folder automatically and keeps its own copy in browser storage. Use the same browser profile and file location. Clearing site data, using a private window or running out of browser storage can remove or prevent a browser-only save. Use Start.bat with Python for automatic loading from disk. Browser-only uploads require a private copy or an existing local owner password in that browser profile. Fresh public HTML copies allow translation but keep weight changes locked.

The password protects changes through the app. Keep your Windows account and files private. Anyone who controls the files can modify or remove them. Keep personal checkpoints and password settings out of public commits.
