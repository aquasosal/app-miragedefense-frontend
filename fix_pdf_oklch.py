#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import time
time.sleep(2)  # Wait for any file locks to release

# Read the file
with open('D:/project/phish/v4/frontend/src/components/reports/PDFReport.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Find and replace the onclone callback
old_onclone = '''      onclone: (clonedDoc) => {
        // Force all elements to use standard RGB colors
        const clonedElement = clonedDoc.body.querySelector('[style*="position: absolute"]');
        if (clonedElement && clonedElement instanceof HTMLElement) {
          // Remove any oklch/lab/lch color functions
          const allElements = clonedElement.querySelectorAll('*');
          allElements.forEach((el) => {
            if (el instanceof HTMLElement) {
              const computedStyle = window.getComputedStyle(el);
              // Force background colors to RGB
              if (computedStyle.backgroundColor && computedStyle.backgroundColor.includes('oklch')) {
                el.style.backgroundColor = '#ffffff';
              }
              // Force text colors to RGB
              if (computedStyle.color && computedStyle.color.includes('oklch')) {
                el.style.color = '#333333';
              }
              // Force border colors to RGB
              if (computedStyle.borderColor && computedStyle.borderColor.includes('oklch')) {
                el.style.borderColor = '#e5e7eb';
              }
            }
          });
        }
      },'''

new_onclone = '''      onclone: (clonedDoc) => {
        // Force all elements to use standard RGB colors
        const clonedElement = clonedDoc.body.querySelector('[style*="position: absolute"]');
        if (clonedElement && clonedElement instanceof HTMLElement) {
          // Remove any Tailwind dark mode and oklch color functions
          const allElements = clonedElement.querySelectorAll('*');
          allElements.forEach((el) => {
            if (el instanceof HTMLElement) {
              // Get all computed styles
              const computedStyle = window.getComputedStyle(el);

              // Convert all color properties to explicit RGB values
              const colorProps = [
                'backgroundColor', 'color', 'borderColor',
                'borderTopColor', 'borderBottomColor', 'borderLeftColor', 'borderRightColor',
                'outlineColor', 'textDecorationColor', 'fill', 'stroke'
              ];

              colorProps.forEach(prop => {
                const value = computedStyle.getPropertyValue(prop);
                if (value && (value.includes('oklch') || value.includes('lab') || value.includes('lch'))) {
                  // Set safe fallback colors
                  if (prop === 'color') {
                    el.style.setProperty(prop, '#333333', 'important');
                  } else if (prop === 'backgroundColor') {
                    el.style.setProperty(prop, '#ffffff', 'important');
                  } else if (prop.includes('border') || prop === 'outlineColor') {
                    el.style.setProperty(prop, '#e5e7eb', 'important');
                  } else {
                    el.style.setProperty(prop, '#000000', 'important');
                  }
                }
              });

              // Force light mode
              el.style.colorScheme = 'light';
            }
          });
        }
      },'''

if old_onclone in content:
    content = content.replace(old_onclone, new_onclone)

    # Write back
    with open('D:/project/phish/v4/frontend/src/components/reports/PDFReport.tsx', 'w', encoding='utf-8') as f:
        f.write(content)

    print("[OK] PDFReport.tsx updated - Enhanced oklch color conversion")
else:
    print("[ERROR] Could not find onclone callback section to replace")
    print("[INFO] File might already be updated or structure changed")
