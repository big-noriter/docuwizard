import { storage } from './storage';
import { templateService } from './services/templates';

async function initializeDefaultTemplates() {
  console.log('템플릿 초기화 시작...');
  
  try {
    // 기존 템플릿 확인
    const existingTemplates = await storage.getDocumentTemplates();
    
    if (existingTemplates.length === 0) {
      console.log('기본 템플릿들을 생성합니다...');
      
      const defaultTemplates = (templateService as any).getDefaultTemplates();
      
      for (const template of defaultTemplates) {
        await storage.createDocumentTemplate({
          ...template,
          id: `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          createdAt: new Date(),
        });
        console.log(`템플릿 생성됨: ${template.name}`);
      }
      
      console.log(`총 ${defaultTemplates.length}개의 기본 템플릿이 생성되었습니다.`);
    } else {
      console.log(`기존 템플릿 ${existingTemplates.length}개가 발견되었습니다.`);
    }
  } catch (error) {
    console.error('템플릿 초기화 중 오류:', error);
  }
}

export { initializeDefaultTemplates };