# Transformer Lab

An interactive French-to-English translator for the [Transformer notebook](../Transformer_model.ipynb).

## Run the frontend

From the repository root, start a local server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory transformer-lab
```

Open [Transformer Lab](http://127.0.0.1:8000/) in a desktop browser. Enter French text and click **Translate**. The first translation loads the 285 MB checkpoint from GitHub. To use your own local copy of the same checkpoint, select **Model info** and choose **Best_translation_weights.pth**.

## Explore

Double-click the cylinder to open it. Double-click **Encoder** or **Decoder** to trace its connections, then click a block to inspect the original Python code. Tap on touchscreens. Select **Guide** for controls.

The browser runs an ONNX export of the model with its original tokenizers and float32 weights from [revision 587d5d5](https://github.com/monishgowda7/Transformer-fromScratch/tree/587d5d5bc7ef4adb8b6dde7ab2921d8b56df037a). Predictions may include errors. The animation illustrates the data flow.

**Ai used only for frontend**
