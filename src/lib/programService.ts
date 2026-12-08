import connectToDatabase from '@/lib/mongodb';
import Program from '@/models/Program';
import { PROGRAMS, ProgramDefinition } from '@/lib/programsData';

export async function getOrSeedPrograms(): Promise<ProgramDefinition[]> {
  try {
    await connectToDatabase();
    const dbPrograms = await Program.find({});

    if (dbPrograms.length === 0) {
      // Seed initial programs from programsData
      for (const prog of PROGRAMS) {
        await Program.create({
          programId: prog.id,
          title: prog.title,
          badge: prog.badge,
          schedule: prog.schedule,
          duration: prog.duration,
          link: prog.link,
          modules: prog.modules.map(m => ({
            id: m.id,
            title: m.title,
            subtopics: m.subtopics || []
          }))
        });
      }

      const seeded = await Program.find({});
      return seeded.map(doc => ({
        id: doc.programId,
        title: doc.title,
        badge: doc.badge,
        schedule: doc.schedule,
        duration: doc.duration,
        link: doc.link,
        modules: doc.modules.map((m: any) => ({
          id: m.id,
          title: m.title,
          subtopics: m.subtopics || []
        }))
      }));
    }

    // One-time migration if python-ml still holds the legacy syllabus
    const pythonMlDoc = dbPrograms.find(doc => doc.programId === 'python-ml');
    // (covers the original 'Computer Fundamentals' syllabus and the 9-module syllabus that replaced it)
    const legacyFirstTitles = ['Computer Fundamentals', 'Python Fundamentals & Problem Solving'];
    if (pythonMlDoc && legacyFirstTitles.includes(pythonMlDoc.modules?.[0]?.title)) {
      const defaultPythonMl = PROGRAMS.find(p => p.id === 'python-ml');
      if (defaultPythonMl) {
        pythonMlDoc.schedule = defaultPythonMl.schedule;
        pythonMlDoc.duration = defaultPythonMl.duration;
        pythonMlDoc.modules = defaultPythonMl.modules.map(m => ({
          id: m.id,
          title: m.title,
          subtopics: m.subtopics || []
        }));
        await pythonMlDoc.save();
      }
    }

    // One-time subtopic renames in the stored python-ml syllabus (old name → new name)
    const subtopicRenames: Record<string, string> = {
      'Agents and Tool Calling': 'Agents, Tool Calling & MCP',
      'Supervised Learning (Regression)': 'Supervised Learning - Regression [Linear, Ridge, Lasso]',
      'Supervised Learning (Classification)': 'Supervised Learning - Classification [Logistic Regression, KNN, Decision Tree, SVM]',
      'Loops - Iterative Statements [for, while, break, continue, range]': 'Loops - Iterative Statements',
      'Project: Customer Data Analysis Report': 'Project: E-commerce Customer Analytics Report',
      'Project: Customer Churn Prediction': 'Project: Real-Time Fraud Detection System',
      'Project: Document Q&A Chatbot': 'Project: JobReady AI: Resume & Interview Copilot',
    };
    if (pythonMlDoc) {
      let renamed = false;
      for (const m of pythonMlDoc.modules || []) {
        (m.subtopics || []).forEach((t: string, idx: number) => {
          const next = subtopicRenames[t];
          if (next) {
            m.subtopics.set(idx, next);
            renamed = true;
          }
        });
      }
      // One-time inserts in the Python module, applied in order: [insert after, new topic]
      const subtopicInserts: [string, string][] = [
        ['Flow Control', 'Loops - Iterative Statements'],
        ['Loops - Iterative Statements', 'Strings'],
      ];
      for (const m of pythonMlDoc.modules || []) {
        for (const [after, topic] of subtopicInserts) {
          const subs: string[] = m.subtopics || [];
          const afterIdx = subs.indexOf(after);
          if (afterIdx !== -1 && !subs.includes(topic)) {
            m.subtopics.splice(afterIdx + 1, 0, topic);
            renamed = true;
          }
        }
      }
      if (renamed) {
        pythonMlDoc.markModified('modules');
        await pythonMlDoc.save();
      }
    }

    return dbPrograms.map(doc => ({
      id: doc.programId,
      title: doc.title,
      badge: doc.badge,
      schedule: doc.schedule,
      duration: doc.duration,
      link: doc.link,
      modules: doc.modules.map((m: any) => ({
        id: m.id,
        title: m.title,
        subtopics: m.subtopics || []
      }))
    }));
  } catch (err) {
    console.warn('getOrSeedPrograms could not reach DB, using static fallback:', err);
    return PROGRAMS;
  }
}
