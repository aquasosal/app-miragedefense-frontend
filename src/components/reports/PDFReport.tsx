import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export interface CampaignReportData {
  campaignName: string;
  companyName: string;
  startDate: string;
  endDate: string;
  totalEmployees: number;
  emailsSent: number;
  clickedCount: number;
  reportedCount: number;
  clickRate: number;
  reportRate: number;
  securityScore: number;
  departmentStats: Array<{
    name: string;
    clickRate: number;
    riskLevel: 'high' | 'medium' | 'low';
  }>;
  highRiskEmployees: Array<{
    name: string;
    department: string;
    clickCount: number;
  }>;
}

// 다음 훈련 날짜 계산 (3개월 후)
const getNextTrainingDate = () => {
  const next = new Date();
  next.setMonth(next.getMonth() + 3);
  return next.toLocaleDateString('ko-KR');
};

// Convert OKLCH/LAB/LCH colors to RGB with aggressive fallback
const convertCSSColor = (color: string, propName: string): string => {
  if (!color) return color;

  // If it contains oklch/lab/lch, use safe fallback
  if (color.includes("oklch") || color.includes("lch") || color.includes("lab")) {
    // Map to safe colors based on property
    if (propName === 'color' || propName === 'textDecorationColor') {
      return 'rgb(51, 51, 51)'; // #333333
    } else if (propName === 'backgroundColor') {
      return 'rgb(255, 255, 255)'; // #ffffff
    } else if (propName.includes('border') || propName === 'outlineColor') {
      return 'rgb(229, 231, 235)'; // #e5e7eb
    } else if (propName === 'fill' || propName === 'stroke') {
      return 'rgb(0, 0, 0)'; // #000000
    }
    return 'rgb(0, 0, 0)'; // default black
  }

  return color;
};

export const generatePDFReport = async (data: CampaignReportData) => {
  console.log('[PDF] Starting PDF generation...');

  // 숨겨진 HTML 템플릿 생성
  const reportElement = document.createElement('div');
  reportElement.style.position = 'absolute';
  reportElement.style.left = '-9999px';
  reportElement.style.width = '210mm'; // A4 width
  reportElement.style.padding = '20mm';
  reportElement.style.backgroundColor = '#ffffff';
  reportElement.style.colorScheme = 'light'; // Force light mode to avoid oklch
  reportElement.style.color = '#333333'; // Explicit text color
  reportElement.style.fontFamily = 'Arial, sans-serif'; // Explicit font

  reportElement.innerHTML = `
    <div style="font-family: Arial, sans-serif; color: #333;">
      <!-- 헤더 -->
      <div style="text-align: center; margin-bottom: 40px;">
        <h1 style="color: #2563eb; font-size: 32px; margin: 0;">
          MirageDefense 피싱 훈련 보고서
        </h1>
        <p style="color: #6b7280; font-size: 14px;">
          ${data.companyName} | ${data.startDate} ~ ${data.endDate}
        </p>
      </div>

      <!-- 요약 점수 -->
      <div style="background: linear-gradient(135deg, #2563eb 0%, #3b82f6 100%);
                  padding: 30px; border-radius: 16px; text-align: center;
                  margin-bottom: 30px; color: white;">
        <h2 style="margin: 0; font-size: 18px; font-weight: normal;">보안 점수</h2>
        <p style="font-size: 72px; font-weight: bold; margin: 10px 0;">
          ${data.securityScore}점
        </p>
        <p style="font-size: 14px; opacity: 0.9;">
          ${data.securityScore >= 80 ? '✅ 우수' : data.securityScore >= 60 ? '⚠️ 보통' : '🔴 주의 필요'}
        </p>
      </div>

      <!-- 핵심 지표 (4개) -->
      <div style="display: grid; grid-template-columns: repeat(2, 1fr);
                  gap: 20px; margin-bottom: 30px;">

        <div style="background: #f9fafb; padding: 20px; border-radius: 12px;
                    border-left: 4px solid #2563eb;">
          <p style="color: #6b7280; font-size: 12px; margin: 0;">전체 직원</p>
          <p style="font-size: 36px; font-weight: bold; margin: 5px 0; color: #111827;">
            ${data.totalEmployees}명
          </p>
        </div>

        <div style="background: #f9fafb; padding: 20px; border-radius: 12px;
                    border-left: 4px solid #10b981;">
          <p style="color: #6b7280; font-size: 12px; margin: 0;">이메일 발송</p>
          <p style="font-size: 36px; font-weight: bold; margin: 5px 0; color: #111827;">
            ${data.emailsSent}통
          </p>
        </div>

        <div style="background: #f9fafb; padding: 20px; border-radius: 12px;
                    border-left: 4px solid ${(data.clickRate || 0) > 30 ? '#ef4444' : (data.clickRate || 0) > 15 ? '#f59e0b' : '#10b981'};">
          <p style="color: #6b7280; font-size: 12px; margin: 0;">클릭률</p>
          <p style="font-size: 36px; font-weight: bold; margin: 5px 0; color: #111827;">
            ${(data.clickRate || 0).toFixed(1)}%
          </p>
          <p style="color: #6b7280; font-size: 11px; margin: 0;">
            ${data.clickedCount || 0}명 클릭
          </p>
        </div>

        <div style="background: #f9fafb; padding: 20px; border-radius: 12px;
                    border-left: 4px solid #8b5cf6;">
          <p style="color: #6b7280; font-size: 12px; margin: 0;">신고율</p>
          <p style="font-size: 36px; font-weight: bold; margin: 5px 0; color: #111827;">
            ${(data.reportRate || 0).toFixed(1)}%
          </p>
          <p style="color: #6b7280; font-size: 11px; margin: 0;">
            ${data.reportedCount || 0}명 신고
          </p>
        </div>
      </div>

      <!-- 부서별 분석 -->
      ${data.departmentStats && data.departmentStats.length > 0 ? `
        <div style="margin-bottom: 30px;">
          <h3 style="color: #111827; font-size: 20px; margin-bottom: 15px;">
            📊 부서별 위험도
          </h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr style="background: #f3f4f6;">
                <th style="padding: 12px; text-align: left; border-bottom: 2px solid #e5e7eb;">
                  부서명
                </th>
                <th style="padding: 12px; text-align: center; border-bottom: 2px solid #e5e7eb;">
                  클릭률
                </th>
                <th style="padding: 12px; text-align: center; border-bottom: 2px solid #e5e7eb;">
                  위험도
                </th>
              </tr>
            </thead>
            <tbody>
              ${data.departmentStats.map(dept => `
                <tr>
                  <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
                    ${dept.name || '미지정'}
                  </td>
                  <td style="padding: 12px; text-align: center; border-bottom: 1px solid #e5e7eb;">
                    ${(dept.clickRate || 0).toFixed(1)}%
                  </td>
                  <td style="padding: 12px; text-align: center; border-bottom: 1px solid #e5e7eb;">
                    ${dept.riskLevel === 'high' ? '🔴 높음' : dept.riskLevel === 'medium' ? '🟡 보통' : '🟢 낮음'}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}

      <!-- 위험 직원 -->
      ${data.highRiskEmployees && data.highRiskEmployees.length > 0 ? `
        <div style="background: #fef2f2; border: 2px solid #ef4444;
                    border-radius: 12px; padding: 20px; margin-bottom: 30px;">
          <h3 style="color: #dc2626; font-size: 18px; margin-top: 0;">
            ⚠️ 개인 교육 필요 (${data.highRiskEmployees.length}명)
          </h3>
          <table style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr>
                <th style="padding: 8px; text-align: left; border-bottom: 1px solid #fca5a5;">
                  이름
                </th>
                <th style="padding: 8px; text-align: left; border-bottom: 1px solid #fca5a5;">
                  부서
                </th>
                <th style="padding: 8px; text-align: center; border-bottom: 1px solid #fca5a5;">
                  클릭 횟수
                </th>
              </tr>
            </thead>
            <tbody>
              ${data.highRiskEmployees.map(emp => `
                <tr>
                  <td style="padding: 8px; border-bottom: 1px solid #fecaca;">
                    ${emp.name || '이름 없음'}
                  </td>
                  <td style="padding: 8px; border-bottom: 1px solid #fecaca;">
                    ${emp.department || '미지정'}
                  </td>
                  <td style="padding: 8px; text-align: center; border-bottom: 1px solid #fecaca;">
                    ${emp.clickCount || 0}회
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}

      <!-- 권장 사항 -->
      <div style="background: #eff6ff; border-left: 4px solid #2563eb;
                  padding: 20px; border-radius: 8px; margin-bottom: 30px;">
        <h3 style="color: #1e40af; font-size: 18px; margin-top: 0;">
          💡 권장 조치 사항
        </h3>
        <ul style="color: #1e3a8a; margin: 0; padding-left: 20px;">
          ${(data.clickRate || 0) > 30 ?
            '<li>전사 보안 교육 긴급 실시 필요</li>' : ''}
          ${data.highRiskEmployees && data.highRiskEmployees.length > 0 ?
            '<li>위험 직원 대상 개인 교육 진행</li>' : ''}
          ${data.departmentStats && data.departmentStats.some(d => d.riskLevel === 'high') ?
            '<li>고위험 부서 집중 관리 필요</li>' : ''}
          ${(data.reportRate || 0) < 10 ?
            '<li>피싱 신고 프로세스 교육 강화</li>' : ''}
          <li>다음 훈련 권장일: ${getNextTrainingDate()}</li>
        </ul>
      </div>

      <!-- 푸터 -->
      <div style="text-align: center; color: #9ca3af; font-size: 12px;
                  padding-top: 20px; border-top: 1px solid #e5e7eb;">
        <p>본 보고서는 MirageDefense에서 자동 생성되었습니다.</p>
        <p>생성일: ${new Date().toLocaleString('ko-KR')}</p>
        <p>문의: support@miragedefense.com</p>
      </div>
    </div>
  `;

  document.body.appendChild(reportElement);

  try {
    // 원본 DOM에서도 oklch 색상 제거 (html2canvas 파싱 전에)
    const allOriginalElements = reportElement.querySelectorAll('*');
    const colorProps = [
      'backgroundColor', 'color', 'borderColor',
      'borderTopColor', 'borderBottomColor',
      'borderLeftColor', 'borderRightColor',
      'outlineColor', 'textDecorationColor',
      'fill', 'stroke', 'caretColor', 'columnRuleColor'
    ];

    let oklchFoundCount = 0;
    allOriginalElements.forEach((el) => {
      const element = el as HTMLElement;

      // Computed styles에서도 확인 (브라우저/Tailwind 기본값)
      try {
        const computedStyles = window.getComputedStyle(element);
        colorProps.forEach((prop) => {
          try {
            const computedVal = computedStyles.getPropertyValue(prop);
            if (computedVal && (computedVal.includes("oklch") || computedVal.includes("lch") || computedVal.includes("lab") || computedVal.includes("color("))) {
              oklchFoundCount++;
              const converted = convertCSSColor(computedVal, prop);
              console.log(`[PDF] Converting ${prop}: ${computedVal} -> ${converted}`);
              element.style.setProperty(prop, converted, "important");
            }
          } catch (e) {
            // Ignore
          }
        });
      } catch (e) {
        // Ignore getComputedStyle errors
      }

      // Inline styles도 확인
      if (element.style) {
        colorProps.forEach((prop) => {
          try {
            const val = element.style.getPropertyValue(prop);
            if (val && (val.includes("oklch") || val.includes("lch") || val.includes("lab") || val.includes("color("))) {
              oklchFoundCount++;
              const converted = convertCSSColor(val, prop);
              console.log(`[PDF] Converting inline ${prop}: ${val} -> ${converted}`);
              element.style.setProperty(prop, converted, "important");
            }
          } catch (e) {
            // Ignore
          }
        });
      }
    });

    console.log(`[PDF] Found and converted ${oklchFoundCount} oklch/lch/lab colors`);

    // HTML을 Canvas로 변환
    const canvas = await html2canvas(reportElement, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: reportElement.scrollWidth,
      windowHeight: reportElement.scrollHeight,
      foreignObjectRendering: false, // OKLCH 파싱 문제 방지
      allowTaint: true, // CORS 관련 문제 방지
      onclone: (clonedDoc) => {
        // Find all elements including the cloned report element
        const allElements = clonedDoc.querySelectorAll('*');
        
        const colorProps = [
          'backgroundColor', 'color', 'borderColor',
          'borderTopColor', 'borderBottomColor',
          'borderLeftColor', 'borderRightColor',
          'outlineColor', 'textDecorationColor',
          'fill', 'stroke', 'caretColor', 'columnRuleColor'
        ];

        allElements.forEach((el) => {
          const element = el as HTMLElement;
          
          // Get all computed styles
          try {
            const styles = clonedDoc.defaultView?.getComputedStyle(element);
            
            if (styles) {
              colorProps.forEach((prop) => {
                const val = styles.getPropertyValue(prop);
                if (val && (val.includes("oklch") || val.includes("lch") || val.includes("lab") || val.includes("color("))) {
                  // Replace with safe RGB color
                  element.style.setProperty(prop, convertCSSColor(val, prop), "important");
                }
              });
            }
          } catch (e) {
            // Ignore style access errors
          }

          // Also check and fix inline styles
          if (element.style) {
            colorProps.forEach((prop) => {
              try {
                const inlineVal = element.style.getPropertyValue(prop);
                if (inlineVal && (inlineVal.includes("oklch") || inlineVal.includes("lch") || inlineVal.includes("lab") || inlineVal.includes("color("))) {
                  element.style.setProperty(prop, convertCSSColor(inlineVal, prop), "important");
                }
              } catch (e) {
                // Ignore
              }
            });
          }

          // Force light mode and safe defaults
          element.style.colorScheme = 'light';
        });
        
        // Also force body styles
        if (clonedDoc.body) {
          clonedDoc.body.style.backgroundColor = '#ffffff';
          clonedDoc.body.style.color = '#333333';
        }
      },
    });

    // PDF 생성
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');

    const imgWidth = 210; // A4 width in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    // 여러 페이지 처리
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= 297; // A4 height

    while (heightLeft > 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= 297;
    }

    // DOM에서 제거
    document.body.removeChild(reportElement);

    // 다운로드
    const fileName = `MirageDefense_Report_${data.companyName}_${data.endDate}.pdf`;
    pdf.save(fileName);

    return { success: true };
  } catch (error) {
    // 에러 발생 시에도 DOM에서 제거
    if (reportElement.parentNode) {
      document.body.removeChild(reportElement);
    }
    throw error;
  }
};
