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

- Put project into github, website, and resume

Get the error system working (also expand the try catch to other parts of the extension)
    ~~get the error info to the popup if possible~~
~~Make sure it won't try to translate massive pages~~
    ~~protect selection text too~~
    ~~in addition to the limits to the number of text nodes sent to the service worker (200?)~~
        ~~also add limits to how large each text node can be?~~

- Do the english translation
    - Make translation bidirectional
        - Should I make a whole different page instead of having dropdowns for the current page?
        - Should it even be bidirectional? Whole point was to get pinyin, english translation was just a bonus
    - Add a function to translate the whole page and replace the html on the page
        - Have a button in the popup send message -> background -> content script
        - Content script grab all html, send to background
        - Background translates everything, send back to content script
        - Content script replaces everything

        - Current plan: content script grabs everything, background seperates the insides to translate and replace in-place, then content script replaces everything
            - Check what content script sees with textContent vs innerHTML
            - textContent seems good, just find a way to ignore style and script tags
                - maybe go thru each element in body, then get the textContents to send
                - when replacing, replace in the innerHTML to display

        - Add mutation observer so it still works when website changes

    - ~~Cache the previous translations so it doesn't have to retranslate every time the popup opens~~
        - ~~Stick it in the chrome storage? How fast is it to access from there?~~
        - ~~Use 2 linked dictionaries, dictA (keyA: valA/keyB) dict B (keyB/valA: valB)~~
            - ~~Allows use cache idx to get chinese text and english translation while still allowing direct chinese -> english pair~~
            - Could potentially work on idx->(chinese and english), chinese->english, english->chinese
                - allows bidirectional cached translation while still being able to use idx
        - ~~Replace oldest pair using circular cache idx (0-499 then start back at 0)~~
            - Using it doesn't refresh it in the cache, so each translation will last in the cache for 500 rounds before being replaced
- Then work on how the popup displays
    - Have a toggle between number and accent mark pinyin
- ~~Get the environment functions working so I can securely store the API key~~
    - ~~Slightly janky workaround since chrome can't use dotenv's process.env, used a gitignored js file to export the key~~
    - Will eventually need an actual solution if this gets distributed to the public

FEATURES

- Utilize content script to detect user selection
- Pinyin-pro gets phrase-seperated pinyin
    - Implement in-place replacement to preserve English spacing on mixed language text
- Use Azure Translation API to translate Chinese text to English
    - Use pinyin to detect if selected text contains Chinese
    - Implement caching with Chrome local storage to decrease token use and increase response time