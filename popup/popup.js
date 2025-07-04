// make this run on a loop whenever the popup is open

chrome.runtime.sendMessage(
    {
        'from': 'popup'
    },
    ({response}) => { // the curly braces unpack the object AKA obj.response -> response
        console.log('popup received response:\n' + response)
    }
);