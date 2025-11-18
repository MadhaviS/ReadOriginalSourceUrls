# Original Source URL Extractor

A simple web tool to extract and display unique `originalSourceUrl` values from JSON data with the structure `document.surfaces[].images`.

## Features

✨ **Key Functionality:**
- Fetches JSON from any URL
- Extracts `originalSourceUrl` from nested `document.surfaces[].images` structure
- Displays only **unique** URLs (removes duplicates automatically)
- Shows count of unique URLs found
- Clickable URLs that open in new tabs
- One-click copy to clipboard for each URL
- Toggle between formatted list view and raw JSON view

## How to Use

1. **Open the tool:**
   - Simply open `index.html` in your web browser

2. **Enter a JSON URL:**
   - Paste the URL of your JSON endpoint in the input field
   - The JSON must have this structure:
     ```json
     {
       "document": {
         "surfaces": [
           {
             "images": [
               {
                 "originalSourceUrl": "https://..."
               }
             ]
           }
         ]
       }
     }
     ```

3. **Fetch the data:**
   - Click "Fetch Data" button or press Enter
   - The tool will extract all unique `originalSourceUrl` values

4. **View results:**
   - See the list of unique URLs with numbering
   - Click any URL to open it in a new tab
   - Click "Copy" button to copy individual URLs
   - Toggle to "Raw JSON" view to see the complete original data

## Testing

You can test with the included sample data:

1. Serve the files using a local web server (required for loading local JSON files)
2. Use the `sample-data.json` file which contains example data with duplicate URLs

## Example JSON Structure

```json
{
  "document": {
    "surfaces": [
      {
        "images": [
          {
            "originalSourceUrl": "https://example.com/image1.jpg"
          },
          {
            "originalSourceUrl": "https://example.com/image2.png"
          }
        ]
      },
      {
        "images": [
          {
            "originalSourceUrl": "https://example.com/image1.jpg"
          }
        ]
      }
    ]
  }
}
```

In this example, the tool would extract 2 unique URLs (removing the duplicate `image1.jpg`):
1. https://example.com/image1.jpg
2. https://example.com/image2.png

## Files

- `index.html` - Main HTML structure
- `script.js` - JavaScript logic for fetching and processing JSON
- `style.css` - Styling and layout
- `sample-data.json` - Example JSON data for testing
- `README.md` - This file

## Browser Compatibility

Works in all modern browsers that support:
- Fetch API
- ES6 JavaScript
- CSS Flexbox
- Clipboard API

## Notes

- If no URLs are found, you'll see a message indicating the data structure doesn't match
- CORS restrictions may prevent loading from some URLs - ensure the API allows cross-origin requests
- The tool automatically removes duplicate URLs using JavaScript Set

