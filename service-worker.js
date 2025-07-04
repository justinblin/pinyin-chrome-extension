console.log('start running background service worker');

let chinese = '';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('background service worker received message:');
    console.log(message);

    if (message.from == 'content-script') {
        chinese = message.selectedText
        sendResponse({
            'response': 'selected text successfully stored'
        });
    }
    else if (message.from == 'popup') {
        sendResponse({
            'response': chinese
        });
    }
    else {
        throw new Error('service worker received message from unknown origin');
    }

    // RESPONSE TO POPUP SHOULD BE SMTH MORE LIKE THIS ONCE THE TRANSLATION AND PINYIN ARE UP
    // chrome.runtime.sendMessage(
    //     {
    //         'from': 'service-worker',
    //         'chinese': '你好',
    //         'pinyin': 'ni3 hao3',
    //         'english': 'Hello'
    //     }
    // );
    
    return true; // keep connection open until send response (only for async? doesn't seem necessary for mine but keep anyway)
})