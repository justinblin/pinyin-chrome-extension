1. Content script detects when a user chooses some text
    Somehow detect if it's chinese text, maybe only run when the user click the extension icon
    Send the text to the background service worker
        Start with having a text input in the popup
        Eventually work to just user selecting text?
2. Background service worker does the pinyin conversion
    Send the converted pinyin and original text to the popup
3. Popup displays the pinyin and text
    Have a how-to-use page in the popup