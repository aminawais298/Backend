import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create cohort
  const cohort = await prisma.cohort.upsert({
    where: { id: 'cohort-1-2026' },
    update: {},
    create: {
      id: 'cohort-1-2026',
      name: 'Cohort 1 — 2026',
      startDate: new Date('2026-05-01'),
      endDate: new Date('2027-04-30'),
      description: 'The inaugural cohort of Intellorium Business School',
      studentCount: 0,
    },
  });

  // Create flagship program
  const curriculum = {
    month1: { title: 'Business Foundations', topics: ['Business Model Canvas', 'Market Research', 'Customer Discovery', 'Value Proposition'] },
    month2: { title: 'Brand & Identity', topics: ['Personal Branding', 'Digital Presence', 'Content Strategy', 'Social Media Marketing'] },
    month3: { title: 'Sales & Revenue', topics: ['Sales Psychology', 'Pricing Strategy', 'Customer Acquisition', 'First Revenue Challenge'] },
    month4: { title: 'Operations & Systems', topics: ['Process Design', 'Team Building', 'Financial Management', 'Legal Basics'] },
    month5: { title: 'Growth & Scale', topics: ['Growth Hacking', 'Investor Pitch', 'Strategic Partnerships', 'Market Expansion'] },
    month6: { title: 'Mid-Program Review', topics: ['Business Audit', 'Cohort Showcase', 'Mentor Sessions', 'Goal Reset'] },
    month7: { title: 'Advanced Marketing', topics: ['Performance Marketing', 'SEO/SEM', 'Email Marketing', 'Analytics'] },
    month8: { title: 'Leadership & Management', topics: ['Leadership Skills', 'Team Management', 'Conflict Resolution', 'Culture Building'] },
    month9: { title: 'Finance & Investment', topics: ['Financial Modelling', 'Fundraising', 'Angel/VC Landscape', 'Term Sheets'] },
    month10: { title: 'Innovation & Product', topics: ['Product Development', 'Agile Methodology', 'UX Principles', 'Tech for Business'] },
    month11: { title: 'Exit & Scale Strategies', topics: ['M&A Basics', 'Franchising', 'International Expansion', 'Exit Planning'] },
    month12: { title: 'Graduation & Launch', topics: ['Final Pitch', 'Investor Demo Day', 'Certification', 'Alumni Network'] },
  };

  await prisma.program.upsert({
    where: { id: 'pmba-cohort-1-2026' },
    update: {},
    create: {
      id: 'pmba-cohort-1-2026',
      name: 'Practical MBA — Cohort 1',
      description: 'A 12-month intensive program where you build a real business with mentorship, cohort support, and Intellorium backing. No theory — pure practice.',
      duration: 12,
      startDate: new Date('2026-05-01'),
      endDate: new Date('2027-04-30'),
      fee: 125000,
      serviceFeesPercentage: 15,
      maxStudents: 60,
      currentStudents: 0,
      status: 'UPCOMING',
      curriculum,
      cohortId: cohort.id,
    },
  });

  // Admin user
  const adminPassword = await bcrypt.hash('Admin@123456', 10);
  await prisma.user.upsert({
    where: { email: 'admin@intellorium.com' },
    update: {},
    create: {
      email: 'admin@intellorium.com',
      password: adminPassword,
      role: 'ADMIN',
      emailVerified: true,
    },
  });

  // Test student
  const studentPassword = await bcrypt.hash('Student@123456', 10);
  const testUser = await prisma.user.upsert({
    where: { email: 'student@intellorium.com' },
    update: {},
    create: {
      email: 'student@intellorium.com',
      password: studentPassword,
      role: 'STUDENT',
      emailVerified: true,
      student: {
        create: {
          firstName: 'Ali',
          lastName: 'Khan',
          phone: '0300-1234567',
          city: 'Lahore',
          country: 'Pakistan',
          businessName: 'TechSpark Solutions',
          businessIdea: 'A platform connecting freelancers with local businesses in Pakistan, solving the unemployment problem while helping SMEs scale digitally.',
          cohortId: cohort.id,
          applicationStatus: 'APPROVED',
          paymentStatus: 'PAID',
          enrollmentDate: new Date('2026-05-01'),
          businessMetrics: { totalRevenue: 150000, totalCustomers: 25, lastUpdated: new Date().toISOString() },
        },
      },
    },
    include: { student: true },
  });

  // Add business logs for test student
  if (testUser.student) {
    const logs = [
      { month: 1, revenue: 15000, customers: 3, milestones: 'Launched MVP, got first 3 clients', challenges: 'Finding clients was hard', nextSteps: 'Scale outreach' },
      { month: 2, revenue: 22000, customers: 5, milestones: 'Hit PKR 22K revenue, 5 clients', challenges: 'Pricing too low', nextSteps: 'Raise prices' },
      { month: 3, revenue: 35000, customers: 8, milestones: 'Revenue grew 60%, hired first intern', challenges: 'Operations getting complex', nextSteps: 'Build systems' },
      { month: 4, revenue: 28000, customers: 7, milestones: 'Lost 1 client but improved quality', challenges: 'Client retention', nextSteps: 'Focus on retention' },
      { month: 5, revenue: 48000, customers: 12, milestones: 'PKR 48K! Best month', challenges: 'Scaling delivery', nextSteps: 'Hire second intern' },
      { month: 6, revenue: 52000, customers: 15, milestones: 'PKR 52K, 15 clients, profitable!', challenges: 'Time management', nextSteps: 'Delegate more' },
    ];

    for (const log of logs) {
      await prisma.businessLog.create({
        data: { ...log, studentId: testUser.student.id },
      });
    }
  }

  console.log('✅ Database seeded successfully!');
  console.log('👤 Admin: admin@intellorium.com / Admin@123456');
  console.log('👤 Student: student@intellorium.com / Student@123456');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
