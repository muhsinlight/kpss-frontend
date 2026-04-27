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
  if (!content) return null;

  const [webviewHeight, setWebviewHeight] = useState(fontSize * 2);
  const [isLoaded, setIsLoaded] = useState(false);

  // LaTeX detection: check for common commands or delimiters
  const hasLatex = /[\\$|^|_{}]/.test(content);

  const flatStyle = StyleSheet.flatten(style || {});
  const color = flatStyle.color || '#F0F2FF';

  if (!hasLatex) {
    return <Text style={style}>{content}</Text>;
  }

  // Pre-processing
  let processedContent = content.trim();

  // Sanitize corrupted Turkish characters often seen in OCR/Old PDF data
  const sanitizeTurkish = (text: string) => {
    return text
      .replace(/ğğğ/g, 'ğ').replace(/ııı/g, 'ı').replace(/şşş/g, 'ş')
      .replace(/ççç/g, 'ç').replace(/ööö/g, 'ö').replace(/üüü/g, 'ü')
      .replace(/ĞĞĞ/g, 'Ğ').replace(/İİİ/g, 'İ').replace(/ŞŞŞ/g, 'Ş')
      .replace(/ÇÇÇ/g, 'Ç').replace(/ÖÖÖ/g, 'Ö').replace(/ÜÜÜ/g, 'Ü');
  };

  processedContent = sanitizeTurkish(processedContent);

  
  // If the content doesn't have any delimiters but has LaTeX symbols, wrap it
  if (!processedContent.includes('$') && !processedContent.includes('\\(')) {
      // Use inline $ for short content or explicitly inline props to avoid massive block spacing
      if (inline || processedContent.length < 50) {
          processedContent = `$${processedContent}$`;
      } else {
          // Wrap common LaTeX commands if they are raw and not inside delimiters
          if (processedContent.includes('\\frac') || processedContent.includes('\\sqrt')) {
             processedContent = processedContent.replace(/(\\frac{[^}]*}{[^}]*})/g, '$$$1$$');
             processedContent = processedContent.replace(/(\\sqrt{[^}]*})/g, '$$$1$$');
          }
          // Final fallback for raw symbols if still no delimiters
          if (!processedContent.includes('$')) processedContent = `$${processedContent}$`;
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
          overflow: hidden;
        }
        #container {
          font-family: -apple-system, system-ui, sans-serif;
          font-size: ${fontSize}px;
          color: ${color};
          line-height: 1.4;
          padding: 2px 0;
          display: inline-block;
          width: 100%;
          word-wrap: break-word;
        }
        .katex { font-size: 1.1em !important; }
        .katex-display { margin: 0.5em 0 !important; }
      </style>
    </head>
    <body>
      <div id="container">${processedContent}</div>
      <script>
        function updateHeight() {
          const container = document.getElementById('container');
          const height = container.offsetHeight;
          window.ReactNativeWebView.postMessage(height.toString());
        }

        document.addEventListener("DOMContentLoaded", function() {
          renderMathInElement(document.body, {
            delimiters: [
              {left: "$$", right: "$$", display: true},
              {left: "$", right: "$", display: false},
              {left: "\\\\(", right: "\\\\)", display: false},
              {left: "\\\\[", right: "\\\\]", display: true}
            ],
            throwOnError : false,
            errorColor: "${color}" // Make error text same color as normal text
          });
          
          // Initial measurement
          setTimeout(updateHeight, 50);
          setTimeout(updateHeight, 300); // Second pass for math rendering completion
        });

        // Watch for size changes
        const resizeObserver = new ResizeObserver(() => {
          updateHeight();
        });
        resizeObserver.observe(document.body);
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
          const height = Number(event.nativeEvent.data);
          if (height > 0 && Math.abs(height - webviewHeight) > 2) {
            setWebviewHeight(height + 4); 
            setIsLoaded(true);
          }
        }}
        source={{ html }}
        style={[styles.webview, { opacity: isLoaded ? 1 : 0 }]}
        scrollEnabled={false}
        backgroundColor="transparent"
        showsVerticalScrollIndicator={false}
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
