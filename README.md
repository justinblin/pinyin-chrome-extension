1. Content script detects when a user chooses some text
    Somehow detect if it's chinese text, maybe only run when the user click the extension icon
    Send the text to the background service worker
        Start with having a text input in the popup
        Eventually work to just user selecting text?
2. Background service worker does the pinyin conversion
    Send the converted pinyin and original text to the popup
3. Popup displays the pinyin and text
    Have a how-to-use page in the popup

TODO

SOME weired stuff with cache index retrieval not in order?

- ~~Do the english translation~~
    - Add a function to translate the whole page and replace the html on the page
    - ~~Cache the previous translations so it doesn't have to retranslate every time the popup opens~~
        - ~~Stick it in the chrome storage? How fast is it to access from there?~~
        - ~~Use 2 linked dictionaries, dictA (keyA: valA/keyB) dict B (keyB/valA: valB)~~
            - ~~Allows use cache idx to get chinese text and english translation while still allowing direct chinese -> english pair~~
            - Could potentially work on idx->(chinese and english), chinese->english, english->chinese
                - allows bidirectional cached translation while still being able to use idx
        - ~~Replace oldest pair using circular cache idx (0-499 then start back at 0)~~
            - Using it doesn't refresh it in the cache, so each translation will last in the cache for 500 rounds before being replaced
- Then work on how the popup displays
    - ~~Have a shortcut to open the popup instead of having to click it each time~~
    - ~~Make it prettier~~
    - Have a toggle between number and accent mark pinyin
- ~~Get the environment functions working so I can securely store the API key~~
    - ~~Slightly janky workaround since chrome can't use dotenv's process.env, used a gitignored js file to export the key~~
    - Will eventually need an actual solution if this gets distributed to the public
- ~~Look into the segmentation that pinyin-pro does (segment by phrase)~~
- ~~Work on the pinyin~~
- ~~Main thing rn is passing messages from background service worker to the popup~~
    - ~~Since the popup script is only open when the popup is open, the connection will fail if the popup is closed, causing the current error~~
    - ~~Previous one worked by having the popup initiate a message and background replies with the info~~
        - ~~Probably go with the pull response method~~
        - ~~Use the response code here, can remove it from the content-script -> background messages since unnecessary~~
- ~~Get the pinyin to preserve the English text spacing (some sorta regex or detection)~~