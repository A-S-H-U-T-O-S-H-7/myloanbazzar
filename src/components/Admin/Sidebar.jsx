'use client';
import { useEffect, useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FiMenu, FiX, FiChevronRight, FiSearch } from 'react-icons/fi';
import {
  FaHome, FaSms, FaFileExport, FaMoneyCheckAlt, FaBook, FaHandHoldingUsd, FaMobileAlt,
  FaEnvelopeOpenText, FaHourglassHalf, FaBriefcase, FaUserTie, FaShieldAlt,
  FaRocket,
  FaPhoneAlt,
  FaWhatsapp,
  FaMicrophoneAlt
} from 'react-icons/fa';
import {
  MdReviews, MdReportProblem, MdOutlineAccessTimeFilled, MdFlashAuto, MdOutlineQrCode2,
  MdAssignmentTurnedIn, MdCreditScore, MdPendingActions, MdDoneAll, MdCancel, MdMenuBook,
  MdDownload, MdSupportAgent, MdAttachMoney, MdOutlineHistoryEdu, MdSettings, MdAccountBalance,
  MdOutlineSwapHorizontalCircle,
  MdOutlineDescription,
  MdOutlineSettings,
  MdOutlinePayments
} from "react-icons/md";
import { SiBlogger } from "react-icons/si";
import { RiAccountPinBoxFill, RiAdminFill } from "react-icons/ri";
import { IoMdNotifications, IoMdCash } from "react-icons/io";
import { IoBarChart } from "react-icons/io5";
import { VscReferences } from "react-icons/vsc";
import { BiPlus, BiCog } from "react-icons/bi";
import {
  Scale, BanknoteArrowUp, ChartNoAxesCombined, Codesandbox, Boxes,
  ReceiptIndianRupee, BadgeCheck, Stamp,BarChart3,
  Volume2,
  Users,
  Phone,
  AlertCircle,
  Bell,
  MessageSquare,
  UserX
} from "lucide-react";
import { BsBank2, BsChatSquareDotsFill } from "react-icons/bs";
import { GiExpense, GiWallet, GiMoneyStack } from "react-icons/gi";
import { TbMessageCircleFilled } from "react-icons/tb";
import { FaHourglassEnd } from "react-icons/fa6";
import { BsCreditCard2FrontFill } from "react-icons/bs";
import { BiSpreadsheet } from "react-icons/bi";
import { useAdminAuthStore } from '@/lib/store/authAdminStore';
import { useThemeStore } from '@/lib/store/useThemeStore';

// Menu items with permission keys mapped from API
const allMenuItems = [
  { 
    name: 'Dashboard', 
    link: '/crm/dashboard', 
    icon: <FaHome />,
    permissionKey: 'dashboard'
  },
  { 
    name: 'MIS', 
    link: '/crm/mis',
    icon: <BarChart3 />,
    permissionKey: 'mis'
  },
  {
    name: 'Manage Enquiries',
    icon: <Codesandbox />,
    isDropdown: true,
    subItems: [
      { 
        name: 'Manage Application', 
        link: '/crm/manage-application', 
        icon: <Boxes size={16} />,
        permissionKey: 'manage_application'
      },
      { 
        name: 'Disburse Application', 
        link: '/crm/disburse-application', 
        icon: <MdAssignmentTurnedIn />,
        permissionKey: 'disburse_application'
      },
      { 
        name: 'Credit Approval', 
        link: '/crm/credit-approval', 
        icon: <MdCreditScore />,
        permissionKey: 'credit_approval'
      },
      { 
        name: 'Sanction Application', 
        link: '/crm/sanction-application', 
        icon: <Stamp />,
        permissionKey: 'sanction_application'
      },
      { 
        name: 'Inprocess Application', 
        link: '/crm/inprogress-application', 
        icon: <MdPendingActions />,
        permissionKey: 'inprocess_application'
      },
      { 
        name: 'Followup Application', 
        link: '/crm/followup-application', 
        icon: <FaEnvelopeOpenText />,
        permissionKey: 'followup_application'
      },
      { 
        name: 'Completed Application', 
        link: '/crm/completed-application', 
        icon: <MdDoneAll />,
        permissionKey: 'complete_application'
      },
      { 
        name: 'Pending Application', 
        link: '/crm/pending-application', 
        icon: <FaHourglassHalf />,
        permissionKey: 'pending_application'
      },
      { 
        name: 'Rejected Application', 
        link: '/crm/rejected-application', 
        icon: <MdCancel />,
        permissionKey: 'rejected_application'
      },
      
{ 
    name: 'Closed Not Reloan', 
    link: '/crm/closed-not-reloan', 
    icon: <UserX />,
    permissionKey: 'manage_application'
},
    ]
  },
  { 
    name: 'All Enquiries', 
    link: '/crm/all-enquiries', 
    icon: <TbMessageCircleFilled />,
    permissionKey: 'all_enquiries'
  },
  { 
  name: 'Agent Reports', 
  link: '/crm/agent-reports', 
  icon: <BarChart3 />,
  permissionKey: 'manage_application'
},
  { 
    name: 'Disburse Reporting', 
    link: '/crm/disburse-reporting', 
    icon: <FaHandHoldingUsd />,
    permissionKey: 'disburse_reporting'
  },
  { 
    name: 'Collection Reporting', 
    link: '/crm/collection-reporting', 
    icon: <GiWallet />,
    permissionKey: 'collection_reporting'
  },
  {
    name: 'Auto Collection',
    icon: <MdFlashAuto />,
    isDropdown: true,
    subItems: [
      { 
        name: 'E-Collection', 
        link: '/crm/e-collection', 
        icon: <BsCreditCard2FrontFill />,
        permissionKey: 'auto_collection'
      },
      { 
        name: 'UPI Collection', 
        link: '/crm/upi-collection', 
        icon: <MdOutlineQrCode2 />,
        permissionKey: 'auto_collection'
      },
    ]
  },
   {
    name: 'AI Voice',
    icon: <FaMicrophoneAlt/>,
    isDropdown: true,
    subItems: [
      { 
  name: 'Voice Campaigns', 
  link: '/crm/voice-campaigns', 
  icon: <Volume2 />,
  permissionKey: 'collection_reporting'
},
{ 
  name: 'Voice Campaign Customers', 
  link: '/crm/voice-campaign-customers', 
  icon: <Users />,
  permissionKey: 'collection_reporting'
},
{ 
  name: 'Voice Call Logs', 
  link: '/crm/voice-call-logs', 
  icon: <Phone />,
  permissionKey: 'manage_application'
},
    ]
  },
  
  { 
    name: 'Manage Calls', 
    link: '/crm/manage-calls', 
    icon: <FaPhoneAlt />,
    permissionKey: 'manage_application'
  },
  
  { 
    name: 'Manage Enach', 
    link: '/crm/manage-enach', 
    icon: <MdOutlinePayments />,
    permissionKey: 'collection_reporting'
  },
  {
    name: 'Manage Emails',
    link: '/crm/manage-emails',
    icon: <FaEnvelopeOpenText />,
    permissionKey: 'manage_application'
  },
  {
    name: 'Manage Leads',
    link: '/crm/manage-leads',
    icon: <Users />,
    permissionKey: 'manage_application'
  },
  {
    name: 'Manage Aggregators',
    link: '/crm/manage-aggregators',
    icon: <MdAccountBalance />,
    permissionKey: 'manage_application'
  },
  {
    name: 'Manage Cibils',
    link: '/crm/manage-cibils',
    icon: <MdCreditScore />,
    permissionKey: 'manage_application'
  },
  { 
    name: 'Ledger', 
    link: '/crm/ledger', 
    icon: <BiSpreadsheet />,
    permissionKey: 'ledger'
  },
  { 
    name: 'Bank Ledger', 
    link: '/crm/bank-ledger', 
    icon: <BsBank2 />,
    permissionKey: 'bank_ledger'
  },
  { 
    name: 'Cibil Report', 
    link: '/crm/cibil-report', 
    icon: <BadgeCheck />,
    permissionKey: 'cibil_report'
  },
  { 
    name: 'Tally Ledger', 
    link: '/crm/tally-ledger', 
    icon: <FaBook />,
    permissionKey: 'tally_ledger'
  },
  { 
    name: 'Tally Export', 
    link: '/crm/tally-export', 
    icon: <FaFileExport />,
    permissionKey: 'tally_export'
  },
  { 
    name: 'Overdue Applicants', 
    link: '/crm/overdue-applicant-list', 
    icon: <FaHourglassEnd />,
    permissionKey: 'overdue_applicants'
  },
{ 
    name: 'Overdue Applicants-60days', 
    link: '/crm/overdue-applicants', 
    icon: <AlertCircle />,
    permissionKey: 'overdue_applicants'
},
  { 
    name: 'Cashfree Payment', 
    link: '/crm/payment-receipt', 
    icon: <ReceiptIndianRupee />,
    permissionKey: 'payment_receipt'
  },
  {
    name: 'Profit/Loss Deposit',
    icon: <IoBarChart />,
    isDropdown: true,
    subItems: [
      { 
        name: 'Manage Expenses', 
        link: '/crm/manage-expenses', 
        icon: <GiExpense />,
        permissionKey: 'profit_and_loss'
      },
      { 
        name: 'Track Profit/Loss', 
        link: '/crm/profit-loss', 
        icon: <ChartNoAxesCombined size={16} />,
        permissionKey: 'profit_and_loss'
      },
    ]
  },
  {
    name: 'Master Settings',
    icon: <MdSettings />,
    isDropdown: true,
    subItems: [
      { 
        name: 'Manage Advocate', 
        link: '/crm/manage-advocate', 
        icon: <FaUserTie/>,
        permissionKey: 'manage_advocate'
      },
      { 
        name: 'Manage Banks', 
        link: '/crm/manage-bank', 
        icon: <MdAccountBalance />,
        permissionKey: 'manage_bank'
      },
      { 
        name: 'Manage Admin', 
        link: '/crm/manage-admin', 
        icon: <RiAdminFill />,
        permissionKey: 'manage_admin'
      },
    ]
  },
  
  {
    name: 'Cash/Cheque Deposit',
    icon: <FaMoneyCheckAlt />,
    isDropdown: true,
    subItems: [
      { 
        name: 'Cheque Management', 
        link: '/crm/cheque-management', 
        icon: <BanknoteArrowUp size={16} />,
        permissionKey: 'cheque_deposit'
      },
      { 
        name: 'Cash Management', 
        link: '/crm/cash-management', 
        icon: <IoMdCash />,
        permissionKey: 'cash_deposit'
      },
      { 
        name: 'E-Mandate Management', 
        link: '/crm/e-mandate-management', 
        icon: <FaShieldAlt/>,
        permissionKey: 'emandate_deposit'
      },
    ]
  },
  { 
    name: 'Legal Case', 
    link: '/crm/legal', 
    icon: <Scale />,
    permissionKey: 'legal'
  },
  { 
    name: 'Demand Notices', 
    link: '/crm/demand-notices', 
    icon: <Bell />,
    permissionKey: 'collection_reporting'
},
  {
    name: 'Complaints',
    icon: <MdReportProblem />,
    isDropdown: true,
    subItems: [
      { 
        name: 'Add Complaints', 
        link: '/crm/complaints/add-complaint', 
        icon: <BiPlus />,
        permissionKey: 'complaints'
      },
      { 
        name: 'Manage Complaints', 
        link: '/crm/complaints/manage-complaints', 
        icon: <BiCog />,
        permissionKey: 'complaints'
      },
    ]
  },
  { 
    name: 'RBI Guidelines Management', 
    link: '/crm/rbi-guidelines', 
    icon: <MdMenuBook />,
    permissionKey: 'rbi_guidelines'
  },
  { 
    name: 'Client History', 
    link: '/crm/client-history', 
    icon: <MdOutlineHistoryEdu />,
    permissionKey: 'clients_history'
  },
  {
    name: 'Agencies',
    icon: <MdOutlineSettings />,
    isDropdown: true,
    subItems: [
      {
        name: 'Agency Overdue Applicants',
        link: '/crm/agencies/overdue-applicants',
        icon: <FaHourglassEnd />,
        permissionKey: 'agency_overdue'
      },
      {
        name: 'Agency Client Histories',
        link: '/crm/agencies/client-histories',
        icon: <MdOutlineHistoryEdu />,
        permissionKey: 'agency_client'
      },
    ]
  },
  
  { 
    name: 'Notifications', 
    link: '/crm/notifications', 
    icon: <IoMdNotifications />,
    permissionKey: 'notification'
  },
  {
    name: 'Zapim',
    icon: <FaRocket/>,
    isDropdown: true,
    subItems: [
      { 
        name: 'RCS Messages', 
        link: '/crm/rcs-messages', 
        icon: <FaPhoneAlt />,
        permissionKey: 'notification'
      },
      { 
        name: 'WAWA Messages', 
        link: '/crm/wawa-messages', 
        icon: < BsChatSquareDotsFill />,
        permissionKey: 'notification'
      },
      { 
        name: 'Whatsapp Messages', 
        link: '/crm/whatsapp-messages', 
        icon: < FaWhatsapp />,
        permissionKey: 'notification'
      },
      { 
    name: 'Overdue Messages', 
    link: '/crm/overdue-messages', 
    icon: <MessageSquare />,
    permissionKey: 'notification'
},
    ]
  },
  { 
    name: 'References', 
    link: '/crm/references', 
    icon: <VscReferences />,
    permissionKey: 'references'
  },
  { 
    name: 'Help Ticket', 
    link: '/crm/help-ticket', 
    icon: <MdSupportAgent />,
    permissionKey: 'help_ticket'
  },
  { 
    name: 'Blogs', 
    link: '/crm/blogs', 
    icon: <SiBlogger />,
    permissionKey: 'blogs'
  },
  { 
    name: 'Reviews', 
    link: '/crm/reviews', 
    icon: <MdReviews />,
    permissionKey: 'reviews'
  },
  { 
    name: 'Send SMS', 
    link: '/crm/send-sms', 
    icon: <FaSms />,
    permissionKey: 'send_sms'
  },
  
  { 
    name: 'Registered Users', 
    link: '/crm/registered-users', 
    icon: <FaMobileAlt />,
    permissionKey: 'register_from_app'
  },
  
  
  // {
  //   name: 'Business Loan Enquiry',
  //   icon: <FaMoneyCheckAlt />,
  //   isDropdown: true,
  //   subItems: [
  //     { 
  //       name: 'Upto 5 lacs', 
  //       link: '/crm/businessloan-upto-5l', 
  //       icon: <FaBriefcase />,
  //       permissionKey: 'business_loan_enquiry'
  //     },
  //     { 
  //       name: 'Between 5L-1.5cr', 
  //       link: '/crm/businessloan-above-5l', 
  //       icon: <MdAttachMoney />,
  //       permissionKey: 'business_loan_enquiry'
  //     },
  //   ]
  // },
]; 

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme } = useThemeStore();
  const { hasPermission } = useAdminAuthStore();

  const [isExpanded, setIsExpanded] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [openDropdowns, setOpenDropdowns] = useState({});
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Filter menu based on user permissions
  const filteredMenu = useMemo(() => {
    return allMenuItems
      .map(item => {
        // Handle dropdown items
        if (item.isDropdown && item.subItems) {
          const filteredSubItems = item.subItems.filter(subItem => {
            if (!subItem.permissionKey) return true;
            return hasPermission(subItem.permissionKey);
          });
          
          // Only show dropdown if it has visible sub-items
          if (filteredSubItems.length > 0) {
            return { ...item, subItems: filteredSubItems };
          }
          return null;
        }
        
        // Handle regular menu items
        if (!item.permissionKey) return item;
        return hasPermission(item.permissionKey) ? item : null;
      })
      .filter(Boolean);
  }, [hasPermission]);

  const toggleDropdown = (itemName) => {
    setOpenDropdowns(prev => ({
      ...prev,
      [itemName]: !prev[itemName]
    }));
  };

  const isParentActive = (subItems) => {
    return subItems?.some(subItem => pathname === subItem.link);
  };

  useEffect(() => {
    filteredMenu.forEach(item => {
      if (item.isDropdown && isParentActive(item.subItems)) {
        setOpenDropdowns(prev => ({ ...prev, [item.name]: true }));
      }
    });
  }, [pathname, filteredMenu]);

  const isOpen = isExpanded || isMobileOpen || searchFocused;
  const isDark = theme === "dark";

  // Menu search (only while the menu is open)
  const searchTerm = isOpen ? query.trim().toLowerCase() : '';
  const visibleMenu = useMemo(() => {
    if (!searchTerm) return filteredMenu;
    return filteredMenu
      .map(item => {
        if (item.name.toLowerCase().includes(searchTerm)) return item;
        if (item.isDropdown) {
          const subItems = item.subItems.filter(sub => sub.name.toLowerCase().includes(searchTerm));
          return subItems.length ? { ...item, subItems } : null;
        }
        return null;
      })
      .filter(Boolean);
  }, [filteredMenu, searchTerm]);

  const closeMenu = () => {
    setIsMobileOpen(false);
    setQuery('');
  };

  const openFirstResult = () => {
    const first = visibleMenu[0];
    const link = first?.isDropdown ? first.subItems[0]?.link : first?.link;
    if (link) {
      router.push(link);
      closeMenu();
    }
  };

  if (!isMounted) return null;

  // Shared styles
  const itemBase = 'group relative flex w-full items-center gap-3 rounded-xl px-3 h-11 text-sm font-medium transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60';
  const itemIdle = isDark
    ? 'text-gray-400 hover:bg-white/5 hover:text-white'
    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900';
  const itemActive = isDark
    ? 'bg-emerald-500/10 text-emerald-300 font-semibold'
    : 'bg-emerald-50 text-emerald-700 font-semibold';
  const tileBase = 'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-all duration-200 [&>svg]:h-[18px] [&>svg]:w-[18px]';
  const tileIdle = isDark
    ? 'text-gray-400 group-hover:bg-white/10 group-hover:text-emerald-300'
    : 'text-slate-500 group-hover:bg-white group-hover:text-emerald-600 group-hover:shadow-sm';
  const tileActive = 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/30';
  const tileParent = isDark ? 'bg-emerald-500/15 text-emerald-300' : 'bg-emerald-100 text-emerald-700';

  const ActiveBar = () => (
    <span aria-hidden="true" className="absolute -left-3 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-emerald-400 to-teal-600" />
  );

  return (
    <>
      {/* Mobile menu button */}
      <button
        type="button"
        aria-label={isMobileOpen ? 'Close menu' : 'Open menu'}
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className={`fixed top-3 left-4 z-[50] lg:hidden p-2.5 rounded-xl shadow-lg transition-all duration-300 ${isDark
          ? 'bg-gray-800/90 hover:bg-gray-700/90 text-emerald-400 border border-gray-700'
          : 'bg-white/90 hover:bg-emerald-50 text-emerald-600 border border-slate-200'
          } backdrop-blur-sm`}
      >
        {isMobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
      </button>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={closeMenu}
        />
      )}

      {/* Sidebar */}
      <aside
        aria-label="CRM navigation"
        className={`fixed top-0 left-0 h-full z-50 transition-all duration-300 ease-in-out ${isDark
          ? 'bg-gray-900 text-white border-r border-gray-800 shadow-[8px_0_30px_-12px_rgba(0,0,0,0.6)]'
          : 'bg-white text-slate-900 border-r border-slate-200 shadow-[8px_0_30px_-14px_rgba(15,23,42,0.25)]'
          } ${isMobileOpen ? 'translate-x-0 w-72' : '-translate-x-full w-72'
          } lg:translate-x-0 ${isExpanded || searchFocused ? 'lg:w-74' : 'lg:w-20'
          } flex flex-col overflow-hidden`}
        onMouseEnter={() => setIsExpanded(true)}
        onMouseLeave={() => {
          setIsExpanded(false);
          if (!searchFocused) setQuery('');
        }}
      >
        {/* Brand */}
        <div className={`relative flex h-16 shrink-0 items-center justify-between px-4 border-b ${isDark ? 'border-gray-800' : 'border-slate-200'}`}>
          <Link
            href="/crm/dashboard"
            className="flex min-w-0 items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
            onClick={closeMenu}
          >
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl p-1 shadow-sm ring-1 ${isDark ? 'bg-white ring-white/10' : 'bg-white ring-slate-200'}`}>
              <Image src="/myloanbazar_logo.png" alt="MyLoan Bazar logo" width={246} height={282} sizes="44px" className="h-full w-auto object-contain" />
            </span>
            {isOpen && (
              <span className="min-w-0 leading-tight">
                <span className={`block truncate text-[17px] font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  MyLoan <span className="text-[#E3680C]">Bazar</span>
                </span>
                <span className={`block text-[11px] font-semibold uppercase tracking-[0.18em] ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>
                  CRM Portal
                </span>
              </span>
            )}
          </Link>

          {isMobileOpen && (
            <button
              type="button"
              aria-label="Close menu"
              onClick={closeMenu}
              className={`lg:hidden p-2 rounded-lg transition-colors duration-200 ${isDark
                ? 'hover:bg-gray-800 text-gray-400 hover:text-white'
                : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'
                }`}
            >
              <FiX size={20} />
            </button>
          )}
        </div>

        {/* Search */}
        {isOpen && (
          <div className="shrink-0 px-3 pt-4">
            <label className={`flex h-10 items-center gap-2.5 rounded-xl border px-3 transition-colors focus-within:ring-2 focus-within:ring-emerald-500/30 ${isDark
              ? 'border-gray-700 bg-gray-800/70 text-gray-400 focus-within:border-emerald-500'
              : 'border-slate-200 bg-slate-50 text-slate-400 focus-within:border-emerald-500 focus-within:bg-white'
              }`}>
              <FiSearch className="h-4 w-4 shrink-0" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => {
                  setSearchFocused(false);
                  if (!isExpanded) setQuery('');
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter') openFirstResult();
                  if (e.key === 'Escape') setQuery('');
                }}
                placeholder="Search menu…"
                aria-label="Search menu"
                className={`w-full bg-transparent text-sm outline-none ${isDark ? 'text-gray-100 placeholder-gray-500' : 'text-slate-800 placeholder-slate-400'}`}
              />
            </label>
          </div>
        )}

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden py-4 custom-scrollbar">
          {isOpen && (
            <p className={`px-6 pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
              {searchTerm ? 'Results' : 'Main menu'}
            </p>
          )}
          <nav className="flex flex-col gap-1 px-3">
            {visibleMenu.map((item) => {
              const dropdownOpen = searchTerm ? true : openDropdowns[item.name];
              const parentActive = item.isDropdown && isParentActive(item.subItems);
              const active = !item.isDropdown && pathname === item.link;

              return (
                <div key={item.name}>
                  {item.isDropdown ? (
                    <button
                      type="button"
                      onClick={() => toggleDropdown(item.name)}
                      aria-expanded={!!dropdownOpen}
                      title={isOpen ? undefined : item.name}
                      className={`${itemBase} cursor-pointer justify-between ${parentActive ? (isDark ? 'text-emerald-300' : 'text-emerald-700') : itemIdle}`}
                    >
                      {parentActive && <ActiveBar />}
                      <span className="flex min-w-0 items-center gap-3">
                        <span className={`${tileBase} ${parentActive ? tileParent : tileIdle}`}>
                          {item.icon}
                        </span>
                        {isOpen && (
                          <span className={`truncate ${parentActive ? 'font-semibold' : ''}`}>
                            {item.name}
                          </span>
                        )}
                      </span>
                      {isOpen && (
                        <FiChevronRight
                          size={16}
                          aria-hidden="true"
                          className={`shrink-0 transition-transform duration-200 ${dropdownOpen ? 'rotate-90' : ''} ${isDark ? 'text-gray-500' : 'text-slate-400'}`}
                        />
                      )}
                    </button>
                  ) : (
                    <Link
                      href={item.link}
                      title={isOpen ? undefined : item.name}
                      aria-current={active ? 'page' : undefined}
                      className={`${itemBase} ${active ? itemActive : itemIdle}`}
                      onClick={closeMenu}
                    >
                      {active && <ActiveBar />}
                      <span className={`${tileBase} ${active ? tileActive : tileIdle}`}>
                        {item.icon}
                      </span>
                      {isOpen && (
                        <span className="truncate">
                          {item.name}
                        </span>
                      )}
                    </Link>
                  )}

                  {item.isDropdown && dropdownOpen && isOpen && (
                    <div className={`relative mb-1 ml-[27px] mt-1 space-y-0.5 border-l pl-3 ${isDark ? 'border-gray-700' : 'border-slate-200'}`}>
                      {item.subItems.map((subItem) => {
                        const subActive = pathname === subItem.link;
                        return (
                          <Link
                            key={subItem.link + subItem.name}
                            href={subItem.link}
                            aria-current={subActive ? 'page' : undefined}
                            className={`group relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 [&_svg]:h-[15px] [&_svg]:w-[15px] ${subActive
                              ? (isDark ? 'bg-emerald-500/10 text-emerald-300 font-semibold' : 'bg-emerald-50 text-emerald-700 font-semibold')
                              : (isDark ? 'text-gray-400 hover:bg-white/5 hover:text-white' : 'text-slate-500 hover:bg-slate-100/80 hover:text-slate-900')
                              }`}
                            onClick={closeMenu}
                          >
                            {subActive && (
                              <span aria-hidden="true" className="absolute -left-[13px] top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-emerald-500" />
                            )}
                            <span className={`shrink-0 transition-colors ${subActive ? (isDark ? 'text-emerald-300' : 'text-emerald-600') : (isDark ? 'text-gray-500 group-hover:text-emerald-300' : 'text-slate-400 group-hover:text-emerald-600')}`}>
                              {subItem.icon}
                            </span>
                            <span className="truncate">
                              {subItem.name}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {searchTerm && visibleMenu.length === 0 && (
              <p className={`px-3 py-6 text-center text-sm ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                No menu items match &ldquo;{query.trim()}&rdquo;
              </p>
            )}
          </nav>
        </div>
      </aside>
    </>
  );
}
