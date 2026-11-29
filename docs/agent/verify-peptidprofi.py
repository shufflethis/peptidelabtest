#!/usr/bin/env python3
"""Verify the written PeptidProfi exception is restricted to the named DE review."""
import argparse
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.request import urlopen

SITE = 'https://www.peptidelabtest.org'
REVIEW = '/de/vendors/peptidprofi/'
LINK = 'https://peptidprofi.de/?ref=LABINDEX'
DISCOUNT = re.compile(r'(?<![\d.,])10\s*%(?!\d)')


def require(ok, message):
    if not ok:
        raise SystemExit(message)


class Links(HTMLParser):
    def __init__(self, content):
        super().__init__()
        self.merchant = []
        self.copy = []
        self.feed(content)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        href = a.get('href') or ''
        if tag == 'a' and 'peptidprofi.de' in href.lower():
            self.merchant.append((href, set((a.get('rel') or '').split())))
        if tag == 'button' and a.get('data-copy'):
            self.copy.append(a['data-copy'])


def verify_review(source):
    markup = source
    blocks = re.findall(r'<section\b[^>]*\bid="peptidprofi-partner"[^>]*>(.*?)</section>', markup, re.S)
    require(len(blocks) == 1, 'missing or duplicate review-only offer')
    block = blocks[0]
    parser = Links(block)
    require(len(parser.merchant) == 1, 'wrong number of PeptidProfi shop links')
    href, rel = parser.merchant[0]
    require(href == LINK and {'sponsored', 'nofollow'} <= rel, 'wrong shop destination or rel attributes')
    require(parser.copy == ['LABINDEX'] and '>LABINDEX<' in block, 'wrong copy code')
    plain = ' '.join(unescape(re.sub(r'<[^>]+>', ' ', block)).split())
    require(DISCOUNT.search(plain) and 'Provision' in plain and 'Forschungszwecke' in plain, 'missing discount, disclosure or research-only text')
    require(not Links(markup.replace(block, '', 1)).merchant, 'merchant hyperlink outside approved offer')
    coupon = re.search(r'<section\b[^>]*\bid="coupon"[^>]*>(.*?)</section>', markup, re.S)
    require(coupon and 'href="#peptidprofi-partner"' in coupon[1] and 'Kein Leser-Code' not in coupon[1], 'coupon section contradicts approved offer')


def verify_other(route, content):
    require('id="peptidprofi-partner"' not in content and 'PeptidProfi-Leserangebot' not in content and not Links(content).merchant, f'PeptidProfi offer/link leaked: {route}')
    # LABINDEX is shared by other partners. Only flag it when the same listing item names PeptidProfi.
    if 'LABINDEX' not in content or 'peptidprofi' not in content.lower():
        return
    for m in re.finditer(r'<(tr|li|article|section)\b[^>]*>((?:(?!</?(?:tr|li|article|section|main)\b)[\s\S])*?)</\1>', content, re.I):
        item = m[2]
        if 'LABINDEX' not in item:
            continue
        text = ' '.join(unescape(re.sub(r'<[^>]+>', ' ', item)).split())
        require(not ('peptidprofi' in text.lower() and DISCOUNT.search(text) and (re.search(r'\bLABINDEX\b', text) or 'LABINDEX' in Links(item).copy)), f'PeptidProfi code and discount leaked: {route}')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--live', action='store_true')
    p.add_argument('--dist', type=Path, default=Path('dist'))
    a = p.parse_args()
    if a.live:
        def fetch(route):
            with urlopen(SITE + route, timeout=15) as r:
                require(r.status == 200 and r.url == SITE + route, f'unexpected response for {route}')
                return r.read().decode('utf-8')
        verify_review(fetch(REVIEW))
        others = ['/vendors/peptidprofi/', '/es/vendors/peptidprofi/', '/fr/vendors/peptidprofi/', '/it/vendors/peptidprofi/', '/de/discount-codes/', '/discount-codes/', '/de/prices/']
        for route in others:
            verify_other(route, fetch(route))
    else:
        f = a.dist / REVIEW.lstrip('/') / 'index.html'
        require(f.is_file(), 'missing German review')
        verify_review(f.read_text())
        others = [path for path in a.dist.rglob('*.html') if path != f]
        require(len(others) > 100, 'did not scan the site build')
        for path in others:
            verify_other(path, path.read_text())
    print(f'PeptidProfi verified on German review only; checked {len(others)} other routes.')


if __name__ == '__main__':
    main()
