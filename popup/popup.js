chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('chinese: ' + message.chinese);
    console.log('pinyin: ' + message.pinyin);
    console.log('english: ' + message.english);
    
    return true; // keep connection open until send response (only for async? doesn't seem necessary for mine but keep anyway)
})