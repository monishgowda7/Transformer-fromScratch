# Changing your Transformer weights

Extract the ZIP and double-click Start.bat. You can also open Open-Transformer.html in Chrome or Edge.

1. Click **Weights** at the top and choose **Open private manager**.
2. Sign in to the private site with your account. Enter your owner password and select **Unlock weights**.
3. Choose a PyTorch .pth file and select **Check weights**. Use the same Transformer architecture, vocabulary and tokenizers. Save the FP32 model with `torch.save(model.state_dict(), "new_weights.pth")`.
4. Read the sample translation. Select **Activate on private site** to replace the site model.
5. Select **Save for laptop**. Keep this signed .tlw file private. It contains the model weights and is not encrypted.
6. Return to the laptop app. Under **Weights**, choose the .tlw file, enter your password and click **Verify update**, then **Install on this laptop**.

The site and the laptop keep separate copies. The laptop uses the installed update in the same browser profile. If the browser has limited storage, the app remembers the approval and may ask you to select the same .tlw file when you reopen it. If you clear the browser’s data, move the HTML file or change browsers, you may need to import the signed file again.

To revert, choose **Restore original weights** in the Weights panel on the device or site you want to reset. The original model downloads from GitHub when needed. The small .pth file inside a GitHub source ZIP can be a Git LFS pointer. The actual checkpoint is about 285 MB.

The private site keeps the active version. Keep your own .pth files if you want to use an older version again. Anyone who controls your laptop files or browser profile can edit or clear local data. Keep your Windows account private.
