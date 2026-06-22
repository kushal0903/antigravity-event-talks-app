from flask import Flask, jsonify, render_template, request
import requests
import xml.etree.ElementTree as ET
from bs4 import BeautifulSoup
import re

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

def parse_html_content(html_content):
    """
    Parses the entry HTML content. BigQuery release notes HTML typically has h3 tags for types:
    <h3>Feature</h3>
    <p>...details...</p>
    <h3>Announcement</h3>
    ...
    Returns a list of updates, each update is a dict with type, html_content, and text_content.
    """
    if not html_content:
        return []
    
    soup = BeautifulSoup(html_content, 'html.parser')
    updates = []
    
    current_type = "Update"
    current_elements = []
    
    # Iterate through child nodes to group them under their respective <h3> headers
    for child in soup.contents:
        if child.name in ['h3', 'h2', 'h4']:
            if current_elements:
                html_str = "".join(str(e) for e in current_elements).strip()
                temp_soup = BeautifulSoup(html_str, 'html.parser')
                text_str = temp_soup.get_text().strip()
                if html_str:
                    updates.append({
                        'type': current_type,
                        'html': html_str,
                        'text': text_str
                    })
                current_elements = []
            current_type = child.get_text().strip()
        else:
            current_elements.append(child)
            
    # Add the remaining/last parsed section
    if current_elements:
        html_str = "".join(str(e) for e in current_elements).strip()
        temp_soup = BeautifulSoup(html_str, 'html.parser')
        text_str = temp_soup.get_text().strip()
        if html_str:
            updates.append({
                'type': current_type,
                'html': html_str,
                'text': text_str
            })
            
    # Fallback if no <h3> tags were found in the HTML content
    if not updates and html_content.strip():
        updates.append({
            'type': 'Update',
            'html': html_content,
            'text': soup.get_text().strip()
        })
        
    return updates

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/releases')
def get_releases():
    try:
        # Fetch the official RSS release feed
        response = requests.get(FEED_URL, headers={'User-Agent': 'Mozilla/5.0'}, timeout=15)
        response.raise_for_status()
        
        # Parse XML Atom Feed
        root = ET.fromstring(response.content)
        ns = {'atom': 'http://www.w3.org/2005/Atom'}
        
        entries_data = []
        
        for entry in root.findall('atom:entry', ns):
            title_elem = entry.find('atom:title', ns)
            date_str = title_elem.text if title_elem is not None else "Unknown Date"
            
            id_elem = entry.find('atom:id', ns)
            entry_id = id_elem.text if id_elem is not None else ""
            
            link_elem = entry.find('atom:link', ns)
            link_url = link_elem.attrib.get('href', '') if link_elem is not None else ''
            
            content_elem = entry.find('atom:content', ns)
            html_content = content_elem.text if content_elem is not None else ""
            
            # Parse individual h3 chunks of notes
            raw_updates = parse_html_content(html_content)
            
            for i, up in enumerate(raw_updates):
                cleaned_text = re.sub(r'\s+', ' ', up['text']).strip()
                entries_data.append({
                    'id': f"{entry_id}_{i}",
                    'date': date_str,
                    'type': up['type'],
                    'html': up['html'],
                    'text': cleaned_text,
                    'link': link_url
                })
                
        return jsonify({
            'success': True,
            'title': 'BigQuery Release Notes',
            'updates': entries_data
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    app.run(debug=True, host='127.0.0.1', port=5000)
