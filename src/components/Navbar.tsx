import React, { useState, useRef, useEffect } from 'react';
import { Shield, BarChart3, Activity, Lock, Menu, X, Sparkles, Users, Mail, BookOpen, Briefcase, Calculator, Layers, Linkedin, Twitter, Youtube, FileSearch, Home, Building2, ChevronDown } from 'lucide-react';
import { FreshCommitsLogo } from './FreshCommitsLogo';
import { AppTab } from '../types';

interface NavbarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  jobCount: number;
  isAdminAuthenticated: boolean;
  onLogoutAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  jobCount,
  isAdminAuthenticated,
  onLogoutAdmin,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isMoreActive = activeTab === 'about' || activeTab === 'contact' || activeTab === 'privacy';

  return (
    <>
      <header className="sticky top-0 z-30 bg-white border-b border-[#dadce0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 h-16">
          
          {/* Brand Identity */}
          <div
            onClick={() => setActiveTab('jobs')}
            className="flex items-center gap-2 cursor-pointer group select-none py-2 flex-shrink-0"
            id="nav-brand"
          >
            <FreshCommitsLogo size="sm" showWordmark={true} showDomainBadge={false} />
            <span className="hidden 2xl:inline-flex items-center text-[10px] font-medium bg-[#e8f0fe] text-[#1a73e8] px-2 py-0.5 rounded-full border border-[#d2e3fc] whitespace-nowrap">
              0–2 YoE
            </span>
          </div>

          {/* Desktop Navigation Links (Clean, zero-overlap responsive layout) */}
          <nav className="hidden md:flex items-center gap-0.5 lg:gap-1.5 xl:gap-2 h-full min-w-0">
            <a
              id="nav-tab-home"
              href="/"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('jobs');
              }}
              className={`h-full relative px-2 lg:px-2.5 text-xs lg:text-[13px] font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'jobs'
                  ? 'text-[#1a73e8] after:content-[\'\'] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[3px] after:bg-[#1a73e8] after:rounded-t-full font-semibold'
                  : 'text-[#5f6368] hover:text-[#202124]'
              }`}
            >
              <Home className="w-3.5 h-3.5 text-[#1a73e8] shrink-0" />
              <span>Home</span>
            </a>

            <a
              id="nav-tab-jobs"
              href="/jobs"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('jobs-directory');
              }}
              className={`h-full relative px-2 lg:px-2.5 text-xs lg:text-[13px] font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'jobs-directory'
                  ? 'text-[#1a73e8] after:content-[\'\'] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[3px] after:bg-[#1a73e8] after:rounded-t-full font-semibold'
                  : 'text-[#5f6368] hover:text-[#202124]'
              }`}
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Jobs</span>
              <span className="text-[10px] bg-[#f1f3f4] text-[#5f6368] px-1.5 py-0.5 rounded-full font-mono font-medium">
                {jobCount}
              </span>
            </a>

            <a
              id="nav-tab-companies"
              href="/companies"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('companies');
              }}
              className={`h-full relative px-2 lg:px-2.5 text-xs lg:text-[13px] font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'companies'
                  ? 'text-[#1a73e8] after:content-[\'\'] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[3px] after:bg-[#1a73e8] after:rounded-t-full font-semibold'
                  : 'text-[#5f6368] hover:text-[#202124]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-blue-600 hidden lg:inline shrink-0" />
              <span>Companies</span>
            </a>

            <a
              id="nav-tab-salary"
              href="/salary-guide"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('salary-guide');
              }}
              className={`h-full relative px-2 lg:px-2.5 text-xs lg:text-[13px] font-medium transition-colors flex items-center whitespace-nowrap cursor-pointer ${
                activeTab === 'salary-guide'
                  ? 'text-[#1a73e8] after:content-[\'\'] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[3px] after:bg-[#1a73e8] after:rounded-t-full font-semibold'
                  : 'text-[#5f6368] hover:text-[#202124]'
              }`}
            >
              <span>Salary</span>
            </a>

            <a
              id="nav-tab-pulse"
              href="/pulse"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('pulse');
              }}
              className={`h-full relative px-2 lg:px-2.5 text-xs lg:text-[13px] font-medium transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                activeTab === 'pulse'
                  ? 'text-[#1a73e8] after:content-[\'\'] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[3px] after:bg-[#1a73e8] after:rounded-t-full font-semibold'
                  : 'text-[#5f6368] hover:text-[#202124]'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-[#137333] hidden lg:inline shrink-0" />
              <span>Pulse</span>
            </a>

            <a
              id="nav-tab-insights"
              href="/career-insights"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('insights');
              }}
              className={`h-full relative px-2 lg:px-2.5 text-xs lg:text-[13px] font-medium transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                activeTab === 'insights'
                  ? 'text-[#1a73e8] after:content-[\'\'] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[3px] after:bg-[#1a73e8] after:rounded-t-full font-semibold'
                  : 'text-[#5f6368] hover:text-[#202124]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-violet-600 hidden lg:inline shrink-0" />
              <span>Insights</span>
            </a>

            <a
              id="nav-tab-tools"
              href="/career-tools"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('tools');
              }}
              className={`h-full relative px-2 lg:px-2.5 text-xs lg:text-[13px] font-medium transition-colors flex items-center whitespace-nowrap cursor-pointer ${
                activeTab === 'tools'
                  ? 'text-[#1a73e8] after:content-[\'\'] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[3px] after:bg-[#1a73e8] after:rounded-t-full font-semibold'
                  : 'text-[#5f6368] hover:text-[#202124]'
              }`}
            >
              <span>Tools</span>
            </a>

            <a
              id="nav-tab-blueprints"
              href="/project-blueprints"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('blueprints');
              }}
              className={`h-full relative px-2 lg:px-2.5 text-xs lg:text-[13px] font-medium transition-colors flex items-center whitespace-nowrap cursor-pointer ${
                activeTab === 'blueprints'
                  ? 'text-[#1a73e8] after:content-[\'\'] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[3px] after:bg-[#1a73e8] after:rounded-t-full font-semibold'
                  : 'text-[#5f6368] hover:text-[#202124]'
              }`}
            >
              <span>Blueprints</span>
            </a>

            {/* Secondary Pages & Social Dropdown (Prevents clipping/overlap on desktop widths) */}
            <div className="relative h-full flex items-center" ref={moreMenuRef}>
              <button
                type="button"
                id="nav-tab-more"
                onClick={() => setIsMoreMenuOpen((prev) => !prev)}
                aria-expanded={isMoreMenuOpen}
                aria-haspopup="menu"
                className={`h-full relative px-2 lg:px-2.5 text-xs lg:text-[13px] font-medium transition-colors flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                  isMoreActive || isMoreMenuOpen
                    ? 'text-[#1a73e8] after:content-[\'\'] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[3px] after:bg-[#1a73e8] after:rounded-t-full font-semibold'
                    : 'text-[#5f6368] hover:text-[#202124]'
                }`}
              >
                <span>More</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isMoreMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isMoreMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-[calc(100%+4px)] w-52 bg-white border border-[#dadce0] rounded-xl shadow-lg py-1.5 z-50"
                >
                  <a
                    id="nav-tab-about"
                    href="/about"
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveTab('about');
                      setIsMoreMenuOpen(false);
                    }}
                    className={`flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium transition-colors ${
                      activeTab === 'about' ? 'bg-[#e8f0fe] text-[#1a73e8] font-semibold' : 'text-[#3c4043] hover:bg-[#f1f3f4]'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 text-emerald-600" />
                    <span>About Us</span>
                  </a>
                  <a
                    id="nav-tab-contact"
                    href="/contact"
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveTab('contact');
                      setIsMoreMenuOpen(false);
                    }}
                    className={`flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium transition-colors ${
                      activeTab === 'contact' ? 'bg-[#e8f0fe] text-[#1a73e8] font-semibold' : 'text-[#3c4043] hover:bg-[#f1f3f4]'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5 text-blue-600" />
                    <span>Contact &amp; Support</span>
                  </a>
                  <a
                    id="nav-tab-privacy"
                    href="/privacy"
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveTab('privacy');
                      setIsMoreMenuOpen(false);
                    }}
                    className={`flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium transition-colors ${
                      activeTab === 'privacy' ? 'bg-[#e8f0fe] text-[#1a73e8] font-semibold' : 'text-[#3c4043] hover:bg-[#f1f3f4]'
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5 text-slate-600" />
                    <span>Privacy Policy</span>
                  </a>
                  <div className="my-1.5 border-t border-[#e8eaed]" />
                  <div className="px-3.5 py-1.5 flex items-center justify-between">
                    <span className="text-[11px] font-medium text-[#5f6368]">Follow</span>
                    <div className="flex items-center gap-1.5">
                      <a
                        href="https://www.linkedin.com/company/freshcommits"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded text-[#5f6368] hover:text-[#0A66C2] hover:bg-[#f1f3f4] transition-colors"
                        title="LinkedIn"
                      >
                        <Linkedin className="w-3.5 h-3.5 fill-current" />
                      </a>
                      <a
                        href="https://x.com/Jishaka4"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded text-[#5f6368] hover:text-[#202124] hover:bg-[#f1f3f4] transition-colors"
                        title="Twitter / X"
                      >
                        <Twitter className="w-3.5 h-3.5 fill-current" />
                      </a>
                      <a
                        href="https://www.youtube.com/@FreshCommits-t3l"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded text-[#5f6368] hover:text-[#ea4335] hover:bg-[#f1f3f4] transition-colors"
                        title="YouTube"
                      >
                        <Youtube className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right Action: Admin / Explore Roles Button */}
          <div className="hidden md:flex items-center gap-2 flex-shrink-0">
            {isAdminAuthenticated ? (
              <div className="flex items-center gap-2">
                <button
                  id="nav-btn-admin"
                  onClick={() => setActiveTab('admin')}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                    activeTab === 'admin'
                      ? 'bg-[#1a73e8] text-white shadow-xs'
                      : 'bg-[#f1f3f4] text-[#202124] hover:bg-[#e8eaed]'
                  }`}
                  title="Site Owner Admin Portal"
                >
                  <Lock className="w-3 h-3" />
                  <span>Admin</span>
                </button>
                <button
                  onClick={onLogoutAdmin}
                  className="px-2 py-1.5 text-xs text-[#5f6368] hover:text-[#d93025] font-medium transition-colors cursor-pointer"
                  title="Sign out of Admin"
                >
                  Exit
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  if (activeTab === 'jobs-directory') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else {
                    setActiveTab('jobs-directory');
                  }
                }}
                className="bg-[#1a73e8] hover:bg-[#1557b0] text-white px-3.5 py-2 rounded-full font-medium text-xs lg:text-[13px] transition-all shadow-xs cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>Explore Roles</span>
                <Sparkles className="w-3 h-3 text-amber-300" />
              </button>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden">
            <button
              id="nav-mobile-toggle"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg text-[#5f6368] hover:text-[#202124] hover:bg-[#f1f3f4]"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Always-Visible Quick Discovery Strip (Visitors see all tools & jobs immediately) */}
      <div className="md:hidden border-t border-slate-100 bg-[#f8fafd] px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto scrollbar-none shadow-2xs">
        <button
          onClick={() => {
            setActiveTab('jobs');
            setIsMobileMenuOpen(false);
          }}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap font-medium text-xs transition-colors shrink-0 cursor-pointer ${
            activeTab === 'jobs'
              ? 'bg-[#1a73e8] text-white shadow-2xs font-semibold'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Home className="w-3 h-3 text-[#1a73e8]" />
          <span>Home</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('jobs-directory');
            setIsMobileMenuOpen(false);
          }}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap font-medium text-xs transition-colors shrink-0 cursor-pointer ${
            activeTab === 'jobs-directory'
              ? 'bg-[#1a73e8] text-white shadow-2xs font-semibold'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
          </span>
          <span>Jobs ({jobCount})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('tools');
            try { window.location.hash = '#ats-matcher'; } catch {}
            setIsMobileMenuOpen(false);
          }}
          className={`flex items-center gap-1 px-3 py-1 rounded-full whitespace-nowrap font-medium text-xs transition-colors shrink-0 cursor-pointer ${
            activeTab === 'tools'
              ? 'bg-slate-900 text-white shadow-2xs font-semibold'
              : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
          }`}
        >
          <FileSearch className="w-3 h-3 text-emerald-600" />
          <span>ATS Matcher</span>
          <span className="text-[9px] bg-emerald-500 text-white px-1 py-0.2 rounded font-black uppercase">
            NEW
          </span>
        </button>

        <button
          onClick={() => {
            setActiveTab('tools');
            try { window.location.hash = '#mock-simulator'; } catch {}
            setIsMobileMenuOpen(false);
          }}
          className="flex items-center gap-1 px-3 py-1 rounded-full whitespace-nowrap font-medium text-xs bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
        >
          <span>🎯 Mock Simulator</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('companies');
            setIsMobileMenuOpen(false);
          }}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap font-medium text-xs transition-colors shrink-0 cursor-pointer ${
            activeTab === 'companies'
              ? 'bg-[#1a73e8] text-white shadow-2xs font-semibold'
              : 'bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100'
          }`}
        >
          <Building2 className="w-3 h-3 text-blue-600" />
          <span>Companies</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('salary-guide');
            setIsMobileMenuOpen(false);
          }}
          className={`flex items-center gap-1 px-3 py-1 rounded-full whitespace-nowrap font-medium text-xs transition-colors shrink-0 cursor-pointer ${
            activeTab === 'salary-guide'
              ? 'bg-[#1a73e8] text-white shadow-2xs font-semibold'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <BarChart3 className="w-3 h-3 text-teal-600" />
          <span>Salary</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('pulse');
            setIsMobileMenuOpen(false);
          }}
          className={`flex items-center gap-1 px-3 py-1 rounded-full whitespace-nowrap font-medium text-xs transition-colors shrink-0 cursor-pointer ${
            activeTab === 'pulse'
              ? 'bg-[#1a73e8] text-white shadow-2xs font-semibold'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Activity className="w-3 h-3 text-[#137333]" />
          <span>Pulse</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('blueprints');
            setIsMobileMenuOpen(false);
          }}
          className={`flex items-center gap-1 px-3 py-1 rounded-full whitespace-nowrap font-medium text-xs transition-colors shrink-0 cursor-pointer ${
            activeTab === 'blueprints'
              ? 'bg-[#1a73e8] text-white shadow-2xs font-semibold'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-3 h-3 text-indigo-600" />
          <span>Blueprints</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('insights');
            setIsMobileMenuOpen(false);
          }}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full whitespace-nowrap font-medium text-xs transition-colors shrink-0 cursor-pointer ${
            activeTab === 'insights'
              ? 'bg-violet-700 text-white shadow-2xs font-semibold'
              : 'bg-violet-50 text-violet-800 border border-violet-200 hover:bg-violet-100'
          }`}
        >
          <BookOpen className="w-3 h-3 text-violet-600" />
          <span className="font-semibold">Insights</span>
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1 shadow-lg">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('jobs');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeTab === 'jobs' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
            }`}
          >
            <span className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <Home className="w-4 h-4 text-[#1a73e8]" />
              <span>Home</span>
            </span>
            <span className="text-xs bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-mono">{jobCount}</span>
          </a>

          <a
            href="/jobs"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('jobs-directory');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeTab === 'jobs-directory' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
            }`}
          >
            <span className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#1a73e8]" />
              <span>Jobs</span>
            </span>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full uppercase">100+ Live</span>
          </a>

          <a
            href="/companies"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('companies');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeTab === 'companies' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
            }`}
          >
            <span className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>Companies</span>
            </span>
            <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full uppercase">FAANG</span>
          </a>

          <a
            href="/salary-guide"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('salary-guide');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeTab === 'salary-guide' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-teal-600" />
            Salary
          </a>

          <a
            href="/pulse"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('pulse');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeTab === 'pulse' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
            }`}
          >
            <Activity className="w-4 h-4 text-[#137333]" />
            Hiring Pulse
          </a>

          <a
            href="/career-insights"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('insights');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeTab === 'insights' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
            }`}
          >
            <BookOpen className="w-4 h-4 text-violet-600" />
            Insights
          </a>

          <a
            href="/career-tools"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('tools');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeTab === 'tools' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
            }`}
          >
            <span className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-emerald-600" />
              Career Tools &amp; TC Calculator
            </span>
          </a>

          <a
            href="/project-blueprints"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('blueprints');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeTab === 'blueprints' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
            }`}
          >
            <span className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              Project Blueprints
            </span>
            <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
              New
            </span>
          </a>

          <a
            href="/about"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('about');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeTab === 'about' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
            }`}
          >
            <Users className="w-4 h-4 text-emerald-600" />
            About Us &amp; Editorial Standards
          </a>

          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('contact');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeTab === 'contact' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
            }`}
          >
            <Mail className="w-4 h-4 text-blue-600" />
            Contact &amp; Support Desk
          </a>

          <a
            href="/privacy"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('privacy');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeTab === 'privacy' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
            }`}
          >
            <Shield className="w-4 h-4 text-emerald-600" />
            Privacy Policy
          </a>

          {/* Social Communities */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-around py-2">
            <a
              href="https://www.linkedin.com/company/freshcommits"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#0A66C2] px-2.5 py-1.5 rounded-lg hover:bg-blue-50"
            >
              <Linkedin className="w-4 h-4 fill-current" />
              <span>LinkedIn</span>
            </a>
            <a
              href="https://x.com/Jishaka4"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 px-2.5 py-1.5 rounded-lg hover:bg-slate-100"
            >
              <Twitter className="w-4 h-4 fill-current" />
              <span>Twitter / X</span>
            </a>
            <a
              href="https://www.youtube.com/@FreshCommits-t3l"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs font-semibold text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-50"
              title="FreshCommits YouTube Channel"
            >
              <Youtube className="w-4 h-4" />
              <span>YouTube</span>
            </a>
          </div>

          {/* Mobile Owner Admin Button */}
          {isAdminAuthenticated && (
            <div className="pt-2 border-t border-slate-100 mt-2 space-y-1">
              <button
                onClick={() => {
                  setActiveTab('admin');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold bg-slate-900 text-white"
              >
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <Lock className="w-4 h-4 text-emerald-400" />
                  Owner Admin Panel
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-mono">
                  Active
                </span>
              </button>
              <button
                onClick={() => {
                  onLogoutAdmin();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 text-xs text-rose-600 font-semibold hover:bg-rose-50 rounded"
              >
                Sign out of Admin
              </button>
            </div>
          )}
        </div>
      )}
    </header>

    {/* Mobile Fixed Bottom Navigation Bar (Always visible on mobile devices) */}
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] px-2 py-1.5 flex items-center justify-around"
    >
      <button
        onClick={() => {
          setActiveTab('jobs');
          setIsMobileMenuOpen(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all cursor-pointer ${
          activeTab === 'jobs' ? 'text-[#1a73e8]' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <div className="relative">
          <Briefcase className="w-5 h-5" />
          <span className="absolute -top-1 -right-2 text-[9px] font-bold bg-[#1a73e8] text-white rounded-full px-1 py-0 leading-tight">
            {jobCount > 99 ? '99+' : jobCount}
          </span>
        </div>
        <span className={`text-[10px] mt-0.5 ${activeTab === 'jobs' ? 'font-bold text-[#1a73e8]' : 'font-medium'}`}>
          Jobs
        </span>
      </button>

      <button
        onClick={() => {
          setActiveTab('tools');
          setIsMobileMenuOpen(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all cursor-pointer ${
          activeTab === 'tools' ? 'text-[#1a73e8]' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <div className="relative">
          <Sparkles className="w-5 h-5 text-amber-500" />
          <span className="absolute -top-1 -right-2 text-[8px] font-black bg-emerald-500 text-white rounded-full px-1 py-0 leading-tight uppercase">
            New
          </span>
        </div>
        <span className={`text-[10px] mt-0.5 ${activeTab === 'tools' ? 'font-bold text-[#1a73e8]' : 'font-medium'}`}>
          Tools
        </span>
      </button>

      <button
        onClick={() => {
          setActiveTab('salary-guide');
          setIsMobileMenuOpen(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all cursor-pointer ${
          activeTab === 'salary-guide' ? 'text-[#1a73e8]' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <BarChart3 className="w-5 h-5" />
        <span className={`text-[10px] mt-0.5 ${activeTab === 'salary-guide' ? 'font-bold text-[#1a73e8]' : 'font-medium'}`}>
          Salary
        </span>
      </button>

      <button
        onClick={() => {
          setActiveTab('blueprints');
          setIsMobileMenuOpen(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all cursor-pointer ${
          activeTab === 'blueprints' ? 'text-[#1a73e8]' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <Layers className="w-5 h-5" />
        <span className={`text-[10px] mt-0.5 ${activeTab === 'blueprints' ? 'font-bold text-[#1a73e8]' : 'font-medium'}`}>
          Blueprints
        </span>
      </button>

      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all cursor-pointer ${
          isMobileMenuOpen ? 'text-[#1a73e8]' : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        <span className={`text-[10px] mt-0.5 ${isMobileMenuOpen ? 'font-bold text-[#1a73e8]' : 'font-medium'}`}>
          Menu
        </span>
      </button>
    </nav>
  </>
  );
};
