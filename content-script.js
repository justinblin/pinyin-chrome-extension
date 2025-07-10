// runs when a page is first loaded (doesn't run on chrome:// pages)
console.log('start running content script')

document.addEventListener('mouseup', () => {
    let selectedText = window.getSelection().toString();
    if (selectedText) {
        // THIS WAY ALSO WORKS, JUST USING THE JS ASYNC STUFF INSTEAD OF CHROME'S STUFF

        // (async () => { // make a async function and call it, allows this to wait for the response instead of just undefined
        //     console.log(selectedText)
        //     let {response} = await chrome.runtime.sendMessage({ // the curly braces unpack the object AKA obj.response -> response
        //         selectedText: selectedText
        //     });

        //     console.log('received response: ' + response)
        // })();

        console.log('selected text:\n'+selectedText)
        chrome.runtime.sendMessage(
            {
                'from': 'content-script',
                'task': 'store selected text',
                'selectedText': selectedText
            },
            ({response}) => { // the curly braces unpack the object AKA obj.response -> response
                console.log('content script received response:\n' + response)
            }
        );
    }
});

// go thru each node of the body, only keep if it's text or a child
    // add the text to a list
// do the same for each child (recursion)
function getTextFromHTML(currNode, textList, print=false) {
    let childNodes = currNode.childNodes;
    for (let idx = 0; idx < childNodes.length; idx++) {
        let currChildNode = childNodes[idx];

        // if looking at text (ignore text nodes w/ only whitespace)
        if (currChildNode.nodeType === Node.TEXT_NODE && currChildNode.data.trim().length !== 0) {
            if (print) console.log(currChildNode.data.trim());
            textList.push(currChildNode.data.trim())
        }
        // if looking at HTML element (ignore style and script tags)
        else if (currChildNode.nodeType === Node.ELEMENT_NODE && currChildNode.localName != 'style' && currChildNode.localName != 'script' && currChildNode.localName != 'textarea') {
            getTextFromHTML(currChildNode, textList, print);
        }
    }
}

// only send the full text when background asks for it, store it in the content script

// since each page's full script is different, if user opens a new page (w/ new content script),
// then go back to this page to click translate all, they'd get the results of the new page (if used proactive approach)
    // TLDR send on-demand since proactive send only works for the most recent opened page

    // proactive send works for selected text because user always wants the most recently highlighted text
    // regardless of current active page (content script)
        // if selected text sent on-demand, it would only send most recently highlighted text for the CURRENT active page


let textList = [];
getTextFromHTML(document.body, textList, false);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('content script received message:');
    console.log(message);

    if (message.task === 'get all text') {
        if (textList.length < 200) {
            sendResponse({
                'response': 'retrieving all text',
                'textList': textList,
                'allHTML': document.body.innerHTML
            });
        }
        else {
            sendResponse({
                'response': 'failed retrieving all text, too large'
            })
        }
    }
    else if (message.task === 'display translated html') {
        // replace the translated text onto the screen
        document.body.innerHTML = message.translatedHTML

        sendResponse({
            'response': 'success'
        })
    }
})