document.addEventListener('mouseup', () => {
    const selectedText = window.getSelection().toString();
    if (selectedText) {
        // THIS WAY ALSO WORKS, JUST USING THE JS ASYNC STUFF INSTEAD OF CHROME'S STUFF
        
        // (async () => { // make a async function and call it, allows this to wait for the response instead of just undefined
        //     console.log(selectedText)
        //     const {response} = await chrome.runtime.sendMessage({ // the curly braces unpack the object AKA obj.response -> response
        //         selectedText: selectedText
        //     });

        //     console.log('received response: ' + response)
        // })();

        console.log(selectedText)
        chrome.runtime.sendMessage(
            {
                selectedText: selectedText
            },
            ({response}) => { // the curly braces unpack the object AKA obj.response -> response
                console.log('received response: ' + response)
            }
        );
    }
});

// runs when a page is first loaded (doesn't run on chrome:// pages)
console.log('start running content script')