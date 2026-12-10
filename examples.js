(function () {
  document.querySelectorAll('pre, .terminal-example').forEach(function (box) {
    var button = box.querySelector('.copy');
    if (!button) {
      button = document.createElement('button');
      button.className = 'copy';
      button.textContent = 'Copy';
      box.insertBefore(button, box.firstChild);
    }
    button.type = 'button';
    button.setAttribute('aria-live', 'polite');

    var resetTimer;
    function showResult(message, delay) {
      clearTimeout(resetTimer);
      button.textContent = message;
      resetTimer = setTimeout(function () { button.textContent = 'Copy'; }, delay);
    }

    button.addEventListener('click', function () {
      var code = box.querySelector('code');
      var text;
      if (box.tagName === 'PRE' && code) {
        text = code.textContent;
      } else {
        var list = box.querySelector('ol, ul');
        text = Array.from(list.children).map(function (item, index) {
          return (list.tagName === 'OL' ? (index + 1) + '. ' : '- ') + item.innerText.trim();
        }).join('\n');
      }

      function success() { showResult('Copied', 1400); }
      function failure() { showResult('Copy failed', 2000); }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(success, failure);
      } else {
        var textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        try {
          if (document.execCommand('copy')) success();
          else failure();
        } catch (error) {
          failure();
        } finally {
          textarea.remove();
          button.focus();
        }
      }
    });
  });
})();
