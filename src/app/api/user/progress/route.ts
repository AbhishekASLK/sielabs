import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import ProgramProgress from '@/models/ProgramProgress';
import { getOrSeedPrograms } from '@/lib/programService';
import { PROGRAMS } from '@/lib/programsData';
import { issueCertificate, type IssuedCertificate } from '@/lib/certificates';
import { getSessionUser } from '@/lib/session';

export const dynamic = 'force-dynamic';

// Progress for the signed-in user only (from the session cookie; query parameters are ignored).
export async function GET() {
  try {

    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ message: 'Please sign in again.', programs: [] }, { status: 401 });
    }
    await connectToDatabase();

    // Fetch dynamic programs (with modules & subtopics) from DB
    let allPrograms = await getOrSeedPrograms().catch(() => []);
    if (!allPrograms || allPrograms.length === 0) {
      allPrograms = PROGRAMS;
    }

    // Fetch all global program progress
    let allProgress: any[] = [];
    try {
      allProgress = await ProgramProgress.find({});
    } catch {
      allProgress = [];
    }

    const progressMap: Record<string, string[]> = {};
    const progressUpdatedAt: Record<string, Date> = {};
    allProgress.forEach(p => {
      if (p?.programId) {
        progressMap[p.programId] = p.completedModules || [];
        if (p.updatedAt) progressUpdatedAt[p.programId] = p.updatedAt;
      }
    });

    const enrolledProgramsList = user.enrolledPrograms || [];

    // If user has no enrolled programs array in DB, default to python-ml so their curriculum is visible
    const effectiveEnrolledList = enrolledProgramsList.length > 0
      ? enrolledProgramsList
      : [{ programId: 'python-ml', programName: 'Python with Machine Learning' }];

    // Enrich enrolled programs with GLOBAL program progress
    const enrichedPrograms = effectiveEnrolledList.map((ep: any) => {
      const epId = typeof ep === 'string' ? ep : (ep?.programId || ep?.programName || '');
      const epName = typeof ep === 'string' ? ep : (ep?.programName || ep?.programId || '');

      const def = (allPrograms || []).find(p => 
        (p.id && epId && p.id.toLowerCase() === epId.toLowerCase()) || 
        (p.title && epId && p.title.toLowerCase() === epId.toLowerCase()) ||
        (epName && p.title && p.title.toLowerCase() === epName.toLowerCase()) ||
        (epName && p.id && p.id.toLowerCase() === epName.toLowerCase())
      );
      const targetProgramId = def ? def.id : epId;
      const totalModules = def && Array.isArray(def.modules) ? def.modules.length : 0;
      // Global completed modules for this program from database
      const globalCompletedList = progressMap[targetProgramId] || progressMap[epId] || [];
      const completedCount = globalCompletedList.length;
      const percentage = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;

      const modulesWithStatus = (def && Array.isArray(def.modules) ? def.modules : []).map(m => ({
        ...m,
        isCompleted: globalCompletedList.includes(m.id)
      }));

      return {
        programId: targetProgramId,
        programName: def?.title || epName || 'SieLabs Program',
        badge: (def?.badge || 'Active Cohort').replace(/\s*•.*$/, '').trim() || 'Active Cohort',
        schedule: def?.schedule || 'Weekend Cohort',
        duration: def?.duration || '4 Months',
        link: def?.link || '/programs/index.html',
        enrolledAt: (typeof ep === 'object' && ep?.enrolledAt) ? ep.enrolledAt : new Date(),
        totalModules,
        completedCount,
        percentage,
        isCompleted: percentage === 100,
        modules: modulesWithStatus
      };
    });

    // Issue (or fetch the stored) certificate for every completed program.
    const programsWithCertificates = await Promise.all(
      enrichedPrograms.map(async (prog: (typeof enrichedPrograms)[number]) => {
        let certificate: IssuedCertificate | null = null;
        if (prog.isCompleted) {
          try {
            certificate = await issueCertificate({
              userId: user._id.toString(),
              recipientName: user.name,
              programId: prog.programId,
              programName: prog.programName,
              completedAt: progressUpdatedAt[prog.programId],
            });
          } catch (certErr) {
            console.error('Certificate issue error:', certErr);
          }
        }
        return { ...prog, certificate };
      })
    );

    return NextResponse.json({
      userName: user.name,
      userEmail: user.email,
      role: user.role || 'student',
      programs: programsWithCertificates
    }, { status: 200 });
  } catch (error) {
    console.error('User progress GET error:', error);
    const fallbackPrograms = PROGRAMS.map(prog => ({
      programId: prog.id,
      programName: prog.title,
      badge: (prog.badge || 'Active Cohort').replace(/\s*•.*$/, '').trim() || 'Active Cohort',
      schedule: prog.schedule || 'Weekend Cohort',
      duration: prog.duration || '4 Months',
      link: prog.link || '/programs/index.html',
      enrolledAt: new Date(),
      totalModules: prog.modules.length,
      completedCount: 0,
      percentage: 0,
      isCompleted: false,
      modules: prog.modules.map(m => ({ ...m, isCompleted: false }))
    }));

    return NextResponse.json({ 
      programs: fallbackPrograms,
      message: 'Failed to fetch progress from DB, loaded static curriculum'
    }, { status: 200 });
  }
}
