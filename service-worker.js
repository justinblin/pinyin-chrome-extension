console.log('start running background service worker')

chrome.runtime.onMessage.addListener(({message}, sender, sendResponse) => {
    console.log('background service worker received message: ' + message);
    sendResponse({
        'response': 'heya'
    });

    chrome.runtime.sendMessage(
        {
            'chinese': 0,
            'pinyin': 1,
            'english': 2
        }
    );
    
    return true; // keep connection open until send response (only for async? doesn't seem necessary for mine but keep anyway)
})