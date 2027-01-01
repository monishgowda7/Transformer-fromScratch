# Transformer Lab

An interactive French-to-English translator for the [Transformer notebook](../Transformer_model.ipynb).

## Run the frontend

On Windows, double-click **Start.bat** at the project root to keep your weights on disk. See [Changing weights](../WEIGHTS.md).

To run the browser-only version, start a local server from the repository root with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory transformer-lab
```

Open [Transformer Lab](http://127.0.0.1:8000/) in a desktop browser. Enter French text and click **Translate**. To update a configured copy, open **Weights**, enter your owner password and select **Unlock upload**. Choose a compatible .pth file and click **Apply weights**. Fresh public browser copies keep changes locked. For first-time setup on Windows, see [Changing weights](../WEIGHTS.md). The browser-only version saves the selected model in this browser profile. Enter translates. Shift+Enter adds a line break.

## Explore

Double-click the cylinder to open it. Double-click **Encoder** or **Decoder** to trace its connections, then click a block to inspect the original Python code. Tap on touchscreens. Select **Guide** for controls.

The browser runs an ONNX export of the model with its original tokenizers. Its default float32 weights come from [revision 587d5d5](https://github.com/monishgowda7/Transformer-fromScratch/tree/587d5d5bc7ef4adb8b6dde7ab2921d8b56df037a). A Web Worker checks weights and runs translation in the background. You can explore the model, open Weights or switch code tabs while translation continues. Predictions may include errors. The animation illustrates the data flow.

**Ai used only for frontend**
