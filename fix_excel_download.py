#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import time
time.sleep(2)

# Read the file
with open('D:/project/phish/v4/frontend/src/pages/CampaignDetails.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Find and replace the blob handling code
old_code = '''      const blob = await response.blob();

      // Get filename from Content-Disposition header or use default
      const disposition = response.headers.get('content-disposition');
      let filename = `campaign_results_${id}.xlsx`;
      if (disposition && disposition.includes('filename=')) {
        const filenameMatch = disposition.match(/filename[^;=\\n]*=((['"]).*?\\2|[^;\\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '');
        }
      }

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success('엑셀 파일 다운로드가 완료되었습니다.');'''

new_code = '''      const blob = await response.blob();

      // Validate blob size
      console.log('Excel file blob size:', blob.size, 'bytes');
      if (blob.size === 0) {
        throw new Error('다운로드된 파일이 비어있습니다. 캠페인 데이터를 확인해주세요.');
      }

      if (blob.size < 1000) {
        // Very small file, might be an error response
        const text = await blob.text();
        console.error('Small file detected, content:', text);
        throw new Error('다운로드된 파일 크기가 너무 작습니다. 서버 응답을 확인해주세요.');
      }

      // Get filename from Content-Disposition header or use default
      const disposition = response.headers.get('content-disposition');
      let filename = `campaign_results_${id}.xlsx`;
      if (disposition && disposition.includes('filename=')) {
        const filenameMatch = disposition.match(/filename[^;=\\n]*=((['"]).*?\\2|[^;\\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '');
        }
      }

      console.log('Downloading Excel file:', filename, blob.size, 'bytes');

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success(`엑셀 파일 다운로드가 완료되었습니다. (${(blob.size / 1024).toFixed(1)} KB)`);'''

if old_code in content:
    content = content.replace(old_code, new_code)

    # Write back
    with open('D:/project/phish/v4/frontend/src/pages/CampaignDetails.tsx', 'w', encoding='utf-8') as f:
        f.write(content)

    print("[OK] Excel download validation added")
else:
    print("[ERROR] Could not find the blob handling code")
    print("[INFO] File might already be updated")
