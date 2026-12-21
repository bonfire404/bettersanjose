import { AppleLogo as Apple, Briefcase, Buildings as Building2, Calculator, Compass, Certificate as FileBadge, Flame, HandHeart as HandHelping, HardHat, Handshake as HeartHandshake, IdentificationCard as IdCard, MapTrifold as LandPlot, Bank as Landmark, Icon as LucideIcon, Megaphone, Monitor, Package, TreePalm as Palmtree, ChartPie as PieChart, Broadcast as Radio, Scales as Scale, Shield, ShieldWarning as ShieldAlert, Siren, Smiley as Smile, Plant as Sprout, Stethoscope, Storefront as Store, TreeEvergreen as TreePine, User, UserCheck, ForkKnife as Utensils, Wallet } from '@phosphor-icons/react';

// 1. Map the slugs to specific Lucide icons
export const officeIcons: Record<string, LucideIcon> = {
  // Municipal Departments
  'operation-center': Radio,
  'gender-and-development-office': HeartHandshake,
  'local-civil-registry-office': FileBadge,
  'municipal-planning-and-development-office': Compass,
  'municipal-engineering-office': HardHat,
  'municipal-assessors-office': LandPlot,
  'municipal-social-welfare-development-office': HandHelping,
  'municipal-environment-and-natural-resources-office': TreePine,
  'municipal-treasurers-office': Wallet,
  'public-information-office': Megaphone,
  'municipal-budget-office': PieChart,
  'municipal-accounting-office': Calculator,
  'municipal-human-resource-management-office': UserCheck,
  'municipal-tourism-office': Palmtree,
  'information-and-communication-systems-office': Monitor,
  'local-youth-and-development-office': Smile,
  'municipal-agriculture-office': Sprout,
  'municipal-mdrrmo-office': Siren,
  'municipal-police-station': ShieldAlert,
  'municipal-health-office': Stethoscope,
  'bureau-fire-protection': Flame,
  'business-permit-and-licensing-office': Briefcase,
  'municipal-general-services-office': Package,
  'persons-with-disability-affairs-office': User,
  'municipal-urban-development-and-housing-office': Building2,
  'office-senior-citizens-affairs': User,
  'municipal-nutrition-office': Apple,
  'public-employment-service-office': IdCard,
  'municipal-local-government-operations-office': Landmark,
  // Economic Enterprises
  market: Store,
  slaughterhouse: Utensils,
  // Public Safety
  'public-order-and-safety-office': Shield,
  // Committees
  'bids-and-awards-committee': Scale,
};
