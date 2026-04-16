import React from 'react';
import { StyleSheet, Text, View, Dimensions } from 'react-native';
import { WebView } from 'react-native-webview';

interface MathTextProps {
  content: string;
  style?: any;
  fontSize?: number;
  inline?: boolean;
}

export default function MathText({ content, style, fontSize = 18, inline = false }: MathTextProps) {
  if (!content) return null;

  const [webviewHeight, setWebviewHeight] = React.useState(60);

  // Strengthen detection for exponents (^), subscripts (_), braces ({}), backslashes (\) or dollar signs ($)
  const hasLatex = /[\\$|^|_{}]/.test(content);

  const { 
    marginBottom, 
    marginTop, 
    marginVertical, 
    marginHorizontal, 
    paddingRight, 
    paddingLeft,
    color = '#FFFFFF',
  } = StyleSheet.flatten(style || {});

  if (!hasLatex) {
    return <Text style={style}>{content}</Text>;
  }

  // 1. First, strip any global delimiters that wrap the entire string
  let cleanContent = content.trim();
  if (cleanContent.startsWith('$$') && cleanContent.endsWith('$$')) {
      cleanContent = cleanContent.substring(2, cleanContent.length - 2).trim();
  } else if (cleanContent.startsWith('$') && cleanContent.endsWith('$')) {
      cleanContent = cleanContent.substring(1, cleanContent.length - 1).trim();
  }

  // 2. Pre-process content to auto-wrap only specific math symbols in $ if missing
  let processedContent = cleanContent;
  if (!processedContent.includes('$')) {
      // For short strings that are purely or mostly math (common in options), wrap the WHOLE thing
      const isShortMath = processedContent.length < 20 && /[\\^|_]/.test(processedContent);
      
      if (isShortMath) {
          processedContent = `$$${processedContent}$$`;
      } else {
          // Handle fractions: \frac{...}{...}
          processedContent = processedContent.replace(/\\frac\{[^{}]*\}\{[^{}]*\}/g, '$$$&$$');
          
          // Handle exponents and subscripts: x^2, x_{12}, 2^x
          processedContent = processedContent.replace(/(\w|\))(\^|_)((\w|\d)+|\{[^{}]*\})/g, '$$$&$$');
          
          // Handle specific common commands: \cdot, \times, \pm, \sqrt, \circ
          processedContent = processedContent.replace(/(\\cdot|\\times|\\pm|\\sqrt\{[^{}]*\}|\\sqrt|\\circ)/g, '$$$&$$');
      }
      
      // Ensure we don't have double $$ if they contain $
      processedContent = processedContent.replace(/\$\$+/g, '$');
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
        body {
          font-family: -apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          font-size: ${fontSize}px;
          color: ${color};
          background-color: transparent;
          margin: 0;
          padding: 0;
          display: flex;
          align-items: center;
          line-height: 1.5;
          overflow: hidden;
        }
        #container {
            width: 100%;
        }
      </style>
    </head>
    <body>
      <div id="container">${processedContent}</div>
      <script>
        document.addEventListener("DOMContentLoaded", function() {
          renderMathInElement(document.body, {
            delimiters: [
              {left: "$$", right: "$$", display: true},
              {left: "$", right: "$", display: false},
              {left: "\\\\(", right: "\\\\)", display: false},
              {left: "\\\\[", right: "\\\\]", display: true}
            ],
            throwOnError : false
          });
        });
        
        // Measure and send height
        setTimeout(() => {
            const height = document.body.scrollHeight;
            window.ReactNativeWebView.postMessage(height.toString());
        }, 300);
      </script>
    </body>
    </html>
  `;

  return (
    <View style={[
      styles.container, 
      { marginBottom, marginTop, marginVertical, marginHorizontal, paddingRight, paddingLeft, height: webviewHeight }
    ]}>
      <WebView
        originWhitelist={['*']}
        onMessage={(event) => {
          const height = Number(event.nativeEvent.data);
          if (height > 0) {
            setWebviewHeight(height + 20); // Added small buffer
          }
        }}
        source={{ html }}
        style={styles.webview}
        scrollEnabled={false}
        backgroundColor="transparent"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
