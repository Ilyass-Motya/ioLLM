// Content script for highlighting text
export class TextHighlighter {
  private highlightClass = 'iollm-highlight';

  highlightText(text: string): void {
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      null
    );

    let node;
    while (node = walker.nextNode()) {
      if (node.textContent?.includes(text)) {
        const span = document.createElement('span');
        span.className = this.highlightClass;
        span.textContent = text;
        node.textContent = node.textContent.replace(text, span.outerHTML);
      }
    }
  }

  removeHighlights(): void {
    const highlights = document.querySelectorAll(`.${this.highlightClass}`);
    highlights.forEach(highlight => {
      const parent = highlight.parentNode;
      if (parent) {
        parent.replaceChild(document.createTextNode(highlight.textContent || ''), highlight);
        parent.normalize();
      }
    });
  }
}
