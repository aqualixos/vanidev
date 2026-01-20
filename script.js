function selectButton(img) {
    const textarea = img.parentElement.querySelector('.button-code');
    textarea.select();
    textarea.setSelectionRange(0, 99999); // For mobile devices

    // Try to copy to clipboard
    try {
        document.execCommand('copy');
    } catch (err) {
        console.log('Copy to clipboard not supported');
    }
}