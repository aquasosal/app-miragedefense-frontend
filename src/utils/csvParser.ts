// CSV Parser utility for employee file processing

export interface EmployeeRecord {
  id?: string;
  email: string;
  name: string;
  department?: string;
  position?: string;
}

/**
 * Parse CSV file and count valid employee records
 * @param file - CSV file to parse
 * @returns Promise<number> - Number of valid employee records
 */
export const parseCSVEmployeeCount = async (file: File): Promise<number> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const csvText = event.target?.result as string;
        const lines = csvText.split('\n').filter(line => line.trim() !== '');

        if (lines.length === 0) {
          resolve(0);
          return;
        }

        // Skip header row and count valid data rows
        const dataLines = lines.slice(1);
        let validCount = 0;

        for (const line of dataLines) {
          const columns = line.split(',').map(col => col.trim().replace(/^"(.*)"$/, '$1'));

          // Basic validation: at least email and name columns
          if (columns.length >= 2 && columns[0] && columns[1]) {
            const email = columns[0];
            const name = columns[1];

            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (emailRegex.test(email) && name.length > 0) {
              validCount++;
            }
          }
        }

        resolve(validCount);
      } catch (error) {
        reject(new Error('CSV 파일 파싱 중 오류가 발생했습니다: ' + (error instanceof Error ? error.message : '알 수 없는 오류')));
      }
    };

    reader.onerror = () => {
      reject(new Error('파일을 읽는 중 오류가 발생했습니다.'));
    };

    reader.readAsText(file, 'utf-8');
  });
};

/**
 * Parse CSV file and extract employee records
 * @param file - CSV file to parse
 * @returns Promise<EmployeeRecord[]> - Array of employee records
 */
export const parseCSVEmployees = async (file: File): Promise<EmployeeRecord[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const csvText = event.target?.result as string;
        const lines = csvText.split('\n').filter(line => line.trim() !== '');

        if (lines.length === 0) {
          resolve([]);
          return;
        }

        const dataLines = lines.slice(1);
        const employees: EmployeeRecord[] = [];

        for (const line of dataLines) {
          const columns = line.split(',').map(col => col.trim().replace(/^"(.*)"$/, '$1'));

          if (columns.length >= 2) {
            const employee: EmployeeRecord = {
              email: columns[0],
              name: columns[1],
            };

            // Map additional columns based on header
            if (columns[2]) employee.department = columns[2];
            if (columns[3]) employee.position = columns[3];
            if (columns[4]) employee.id = columns[4];

            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (emailRegex.test(employee.email) && employee.name.length > 0) {
              employees.push(employee);
            }
          }
        }

        resolve(employees);
      } catch (error) {
        reject(new Error('CSV 파일 파싱 중 오류가 발생했습니다: ' + (error instanceof Error ? error.message : '알 수 없는 오류')));
      }
    };

    reader.onerror = () => {
      reject(new Error('파일을 읽는 중 오류가 발생했습니다.'));
    };

    reader.readAsText(file, 'utf-8');
  });
};

/**
 * Validate CSV file format and structure
 * @param file - CSV file to validate
 * @returns Promise<{isValid: boolean, error?: string}> - Validation result
 */
export const validateCSVFormat = async (file: File): Promise<{isValid: boolean, error?: string}> => {
  try {
    const employees = await parseCSVEmployees(file);

    if (employees.length === 0) {
      return {
        isValid: false,
        error: '유효한 직원 데이터가 없습니다. 이메일과 이름 열이 포함된 CSV 파일을 업로드해주세요.'
      };
    }

    return { isValid: true };
  } catch (error) {
    return {
      isValid: false,
      error: error instanceof Error ? error.message : '파일 검증 중 오류가 발생했습니다.'
    };
  }
};