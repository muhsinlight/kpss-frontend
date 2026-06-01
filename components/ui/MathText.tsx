import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';

interface MathTextProps {
  content: string;
  style?: any;
  fontSize?: number;
  inline?: boolean;
}

export default function MathText({ content, style, fontSize = 16, inline = false }: MathTextProps) {
  const [webviewHeight, setWebviewHeight] = useState(fontSize * 1.5);
  const [isLoaded, setIsLoaded] = useState(false);

  if (!content) return null;

  // LaTeX detection: check for common commands or delimiters
  const hasLatexDelimiters = /[\$]|\\\(|\\\[/.test(content);
  const hasLatexCommands = /\\[a-zA-Z]+(?![a-zA-Z0-9])/.test(content) && !/\\[nrt]/.test(content);
  const hasMathSymbols = /[|^_{}]/.test(content);
  
  const shouldRenderLatex = hasLatexDelimiters || hasLatexCommands || hasMathSymbols;

  const flatStyle = StyleSheet.flatten(style || {});
  const color = flatStyle.color || '#F0F2FF';

  if (!shouldRenderLatex) {
    return <Text style={style}>{content.trim().replace(/\n\s*\n\s*\n+/g, '\n\n')}</Text>;
  }

  // Pre-processing
  const sanitizeTurkish = (text: string) => {
    return text
      .replace(/ğğğ/g, 'ğ').replace(/ııı/g, 'ı').replace(/şşş/g, 'ş')
      .replace(/ççç/g, 'ç').replace(/ööö/g, 'ö').replace(/üüü/g, 'ü')
      .replace(/ĞĞĞ/g, 'Ğ').replace(/İİİ/g, 'İ').replace(/ŞŞŞ/g, 'Ş')
      .replace(/ÇÇÇ/g, 'Ç').replace(/ÖÖÖ/g, 'Ö').replace(/ÜÜÜ/g, 'Ü');
  };

  let processedContent = sanitizeTurkish(content)
    .replace(/\n\s*\n\s*\n+/g, '\n\n') // Limit excessive newlines
    .trim();

  // Selective wrapping: ONLY wrap parts that look like raw LaTeX commands
  // This prevents wrapping the entire sentence in $ which causes italics/no-spaces
  if (!processedContent.includes('$') && !processedContent.includes('\\(')) {
    // If it's a short math-heavy string, wrap it entirely
    if (processedContent.length < 30 && (hasLatexCommands || hasMathSymbols)) {
       processedContent = `$${processedContent}$`;
    } else {
       // Wrap individual commands like \frac{...}{...} or symbols like \circ
       processedContent = processedContent.replace(/(\\[a-zA-Z]+({[^{}]*})*)/g, '$$$1$$');
       processedContent = processedContent.replace(/([a-zA-Z0-9]+[\^_]{[^{}]*})/g, '$$$1$$');
       processedContent = processedContent.replace(/([a-zA-Z0-9]+[\^_][a-zA-Z0-9])/g, '$$$1$$');
    }
  }

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
      <script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
      <script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"></script>
      <style>
        * { box-sizing: border-box; }
        body, html {
          margin: 0;
          padding: 0;
          background-color: transparent;
          height: auto !important;
          min-height: 0 !important;
        }
        #measure-container {
          display: block;
          width: 100%;
          padding: 0;
          margin: 0;
        }
        #container {
          font-family: -apple-system, system-ui, sans-serif;
          font-size: ${fontSize}px;
          color: ${color};
          line-height: 1.4;
          padding: 0;
          margin: 0;
          display: block;
          width: 100%;
          word-wrap: break-word;
          white-space: pre-wrap;
        }
        .katex { font-size: 1.05em !important; }
        .katex-display { margin: 0.4em 0 !important; }
      </style>
    </head>
    <body>
      <div id="measure-container">
        <div id="container">${processedContent}</div>
      </div>
      <script>
        function updateHeight() {
          const container = document.getElementById('measure-container');
          const height = container.getBoundingClientRect().height;
          window.ReactNativeWebView.postMessage(height.toString());
        }

        document.addEventListener("DOMContentLoaded", function() {
          renderMathInElement(document.getElementById('container'), {
            delimiters: [
              {left: "$$", right: "$$", display: true},
              {left: "$", right: "$", display: false},
              {left: "\\\\(", right: "\\\\)", display: false},
              {left: "\\\\[", right: "\\\\]", display: true}
            ],
            throwOnError : false,
            errorColor: "${color}"
          });
          
          updateHeight();
          setTimeout(updateHeight, 100);
          setTimeout(updateHeight, 500);
        });

        const resizeObserver = new ResizeObserver(() => {
          updateHeight();
        });
        resizeObserver.observe(document.getElementById('measure-container'));
      </script>
    </body>
    </html>
  `;

  return (
    <View style={[
      styles.container, 
      { 
        height: webviewHeight,
        marginBottom: flatStyle.marginBottom,
        marginTop: flatStyle.marginTop,
        marginVertical: flatStyle.marginVertical,
      }
    ]}>
      <WebView
        originWhitelist={['*']}
        onMessage={(event) => {
          const height = Math.ceil(Number(event.nativeEvent.data));
          if (height > 0 && Math.abs(height - webviewHeight) > 1) {
            setWebviewHeight(height); 
            setIsLoaded(true);
          }
        }}
        source={{ html }}
        style={[styles.webview, { opacity: isLoaded ? 1 : 0 }]}
        scrollEnabled={false}
        backgroundColor="transparent"
        showsVerticalScrollIndicator={false}
        javaScriptEnabled={true}
        domStorageEnabled={true}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  webview: {
    backgroundColor: 'transparent',
  },
});
