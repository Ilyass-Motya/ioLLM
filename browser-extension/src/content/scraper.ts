// Content script for scraping page content
export class PageScraper {
  scrapePage(): { title: string; content: string; url: string } {
    return {
      title: document.title,
      content: document.body.innerText,
      url: window.location.href,
    };
  }

  scrapeSelectedText(): string {
    const selection = window.getSelection();
    return selection?.toString() || '';
  }

  scrapeImages(): string[] {
    const images = document.querySelectorAll('img');
    return Array.from(images).map(img => img.src);
  }
}
