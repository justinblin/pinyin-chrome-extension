// make this run on a loop whenever the popup is open

let chinese_text = '';
let pinyin_text = '';
let segments = '';
let english_text = '';

chrome.runtime.sendMessage(
    {
        'from': 'popup',
        'task': 'popup'
    },
    (response) => { // the curly braces unpack the object AKA obj.response -> response
        console.log('popup received response:');
        console.log(response);

        chinese_text = response.chinese_text;
        pinyin_text = response.pinyin_text;
        segments = response.segments;
        english_text = response.english_text;

        document.getElementById('chinese-text').textContent = chinese_text;
        document.getElementById('pinyin-text').textContent = pinyin_text;
        document.getElementById('english-text').textContent = english_text;
    }
);

function translatePage() {
    let translateButton = document.getElementById('translate-button');
    translateButton.textContent = 'Loading...';

    chrome.runtime.sendMessage(
        {
            'from': 'popup',
            'task': 'translate page'
        },
        ({response}) => {
            console.log('popup received response:')
            console.log(response);
            if (response === 'success') {
                translateButton.textContent = 'Translate Entire Page';
            }
            else {
                translateButton.textContent = 'Error';
            }
        }
    )
}

document.getElementById('translate-button').addEventListener('click', translatePage)