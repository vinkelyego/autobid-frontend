import React, { useState } from 'react';
import { useTransaction } from '../../context/TransactionContext';
import { Vehicle } from '../../types';
import { KRACalculatorModal } from '../common/KRACalculatorModal';
import { AutoBidBrandBanner } from '../common/AutoBidBrandBanner';
import { HowItWorksGuide } from '../common/HowItWorksGuide';
import {
  Search,
  Heart,
  Calculator,
  Gavel,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  Trash2,
  Eye,
  ShieldCheck,
  Compass,
  LogIn,
} from 'lucide-react';

export const ExploreView: React.FC = () => {
  const {
    vehicles,
    openVehicleDetail,
    toggleWatchlist,
    setCustomerTab,
    currentUser,
    isAuthenticated,
  } = useTransaction();

  const [activeTab, setActiveTab] = useState<'all' | 'watchlist'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMake, setSelectedMake] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showCalculator, setShowCalculator] = useState(false);
  const [showGuide, setShowGuide] = useState<boolean>(() => {
    return localStorage.getItem('autobid_hide_guide') !== 'true';
  });

  const handleDismissGuide = () => {
    setShowGuide(false);
    localStorage.setItem('autobid_hide_guide', 'true');
  };

  const watchedVehicles = vehicles.filter((v) => v.isWatched);

  // Filter logic for general exploration
  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch =
      v.make.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.model.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.chassisVin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.auctionHouse.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesMake =
      selectedMake === 'all' || v.make.toLowerCase() === selectedMake.toLowerCase();

    const matchesCategory =
      selectedCategory === 'all' ||
      (selectedCategory === 'hybrid' && v.fuelType === 'Hybrid') ||
      (selectedCategory === 'suv' && (v.model.includes('Harrier') || v.model.includes('CX-5') || v.model.includes('Prado'))) ||
      (selectedCategory === 'wagon' && v.model.includes('Outback'));

    return matchesSearch && matchesMake && matchesCategory;
  });

  return (
    <div className="space-y-6">
      
      {/* PART 1: The AutoBid Section Beneath the Header (AutoBidBrandBanner) */}
      <AutoBidBrandBanner />

      {/* Dismissible Quick User Instructions */}
      {showGuide && <HowItWorksGuide onDismiss={handleDismissGuide} />}

      {/* PART 2: The "Welcome to AutoBid Kenya" Hero Section */}
      <div className="bg-[#0B1F33] text-white rounded-2xl p-4 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          {/* Eyebrow Trust Badge */}
          <div className="inline-flex items-center gap-2 text-xs text-[#00A6A6] font-semibold tracking-wide uppercase mb-3">
            <ShieldCheck className="w-4 h-4" />
            <span>Direct Japanese &amp; UK Auctions · 6-Stage Escrow Trust</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-3 text-balance">
            Welcome to AutoBid Kenya.
            <span className="ml-2.5 inline-block text-xs font-medium px-2.5 py-1 rounded-full bg-slate-800/80 text-teal-300 border border-teal-500/30 align-middle">
              {currentUser ? `Logged in as ${currentUser.fullName}` : 'Guest Session'}
            </span>
          </h1>

          {/* Philosophy Copy */}
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
            From auction rooms to your doorstep, stay in control. You decide. AutoBid facilitates. Bid directly in live Japanese and UK vehicle auctions, secure your funds in a 6-stage escrow trust, and track your vehicle from Yokohama/Southampton to Mombasa and your doorstep.
          </p>

          {/* Interactive Button Group */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => {
                const el = document.getElementById('search-inventory-section');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth' });
                } else {
                  setCustomerTab('explore');
                }
              }}
              className="px-5 py-2.5 bg-[#1677FF] hover:bg-blue-600 text-slate-200 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2.5 shadow-md cursor-pointer border border-[#1677FF]"
            >
              <Compass className="w-4 h-4 text-[#00C2CB] animate-flicker-teal shrink-0" />
              <span className="text-slate-200 font-semibold tracking-wide">Explore Live Auctions</span>
            </button>
          </div>
        </div>

        {/* Subtle Background Watermark Gradient */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none hidden lg:block bg-gradient-to-l from-white/20 to-transparent" />
      </div>

      {/* Hero Search & Discovery Bar */}
      <div id="search-inventory-section" className="rounded-2xl bg-white p-3.5 sm:p-7 border border-slate-200/80 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#00A6A6] uppercase tracking-widest">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00A6A6]" />
              Direct Japan Auction Sourcing
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B1F33] tracking-tight mt-1">
              Find Verified Japanese & Global Vehicles
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-xl">
              Bid in real-time on USS Tokyo, USS Yokohama & TAA Chubu auction lots with guaranteed KRA duty clearance and doorstep delivery in Kenya.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap self-start md:self-auto shrink-0">
            {/* Watchlist Quick Access Button in Explore Header */}
            <button
              onClick={() => setActiveTab(activeTab === 'watchlist' ? 'all' : 'watchlist')}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
                activeTab === 'watchlist'
                  ? 'bg-[#1677FF] text-white border border-[#1677FF] shadow-sm'
                  : watchedVehicles.length > 0
                  ? 'bg-[#DC3545]/10 hover:bg-[#DC3545]/20 text-[#DC3545] border border-[#DC3545]/30'
                  : 'bg-white hover:bg-slate-50 text-slate-600 border border-slate-200'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  activeTab === 'watchlist'
                    ? 'fill-white text-white'
                    : watchedVehicles.length > 0
                    ? 'fill-[#DC3545] text-[#DC3545]'
                    : 'text-slate-400'
                }`}
              />
              <span>Saved Watchlist</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                  activeTab === 'watchlist'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#DC3545] text-white'
                }`}
              >
                {watchedVehicles.length}
              </span>
            </button>

            {/* KRA Calculator Modal CTA */}
            <button
              onClick={() => setShowCalculator(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#00A6A6]/10 hover:bg-[#00A6A6]/20 border border-[#00A6A6]/30 text-[#00A6A6] font-bold text-xs rounded-xl transition-all shadow-xs cursor-pointer"
            >
              <Calculator className="w-4 h-4 text-[#00A6A6]" />
              <span>KRA Calculator</span>
            </button>
          </div>
        </div>

        {/* Search input + Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search make, model, chassis VIN or auction lot #..."
              className="w-full bg-[#F7F9FC] border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#0B1F33] placeholder-slate-400 focus:outline-none focus:border-[#1677FF] focus:bg-white transition-all"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={selectedMake}
              onChange={(e) => setSelectedMake(e.target.value)}
              className="w-full bg-[#F7F9FC] border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-[#0B1F33] focus:outline-none focus:border-[#1677FF] focus:bg-white transition-all font-medium cursor-pointer"
            >
              <option value="all">All Makes (Toyota, Subaru, Mazda...)</option>
              <option value="Toyota">Toyota</option>
              <option value="Subaru">Subaru</option>
              <option value="Mazda">Mazda</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-[#F7F9FC] border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-[#0B1F33] focus:outline-none focus:border-[#1677FF] focus:bg-white transition-all font-medium cursor-pointer"
            >
              <option value="all">All Vehicle Types</option>
              <option value="suv">SUVs & Crossovers</option>
              <option value="hybrid">Hybrids (10% Duty Relief)</option>
              <option value="wagon">Station Wagons</option>
            </select>
          </div>
        </div>

        {/* Quick Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100 text-xs">
          <span className="text-slate-400 text-[11px] font-semibold">Popular Auctions:</span>
          {['USS Tokyo', 'USS Yokohama', 'TAA Chubu', 'CAA Gifu'].map((house) => (
            <button
              key={house}
              onClick={() => setSearchQuery(house)}
              className="px-2.5 py-1 rounded-md bg-[#F7F9FC] hover:bg-slate-200 text-[#0B1F33] text-[11px] font-medium border border-slate-200 transition-colors cursor-pointer"
            >
              {house}
            </button>
          ))}
        </div>
      </div>

      {/* Explore Navigation Tabs: All Auction Inventory vs Saved Watchlist */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-[#0B1F33] text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-[#0B1F33] border border-slate-200'
            }`}
          >
            <Gavel className="w-3.5 h-3.5" />
            <span>All Auction Inventory</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                activeTab === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {filteredVehicles.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('watchlist')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'watchlist'
                ? 'bg-[#1677FF] text-white shadow-xs'
                : 'bg-white text-slate-600 hover:text-[#0B1F33] border border-slate-200'
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 ${
                activeTab === 'watchlist' ? 'fill-white text-white' : 'text-[#DC3545]'
              }`}
            />
            <span>Saved Watchlist</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                activeTab === 'watchlist' ? 'bg-white/20 text-white' : 'bg-[#DC3545]/15 text-[#DC3545]'
              }`}
            >
              {watchedVehicles.length}
            </span>
          </button>
        </div>

        <span className="text-xs text-slate-500 font-mono font-medium hidden sm:inline">
          FX: 1 JPY = 0.88 KES
        </span>
      </div>

      {/* VIEW 1: WATCHLIST SECTION IN EXPLORE */}
      {activeTab === 'watchlist' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0B1F33] flex items-center gap-2">
                <Heart className="w-4 h-4 fill-[#DC3545] text-[#DC3545]" />
                Your Saved Watchlist ({watchedVehicles.length})
              </h2>
              <p className="text-xs text-slate-500">
                Track bidding timelines, live prices, and open the Auction Workspace before hammers fall.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('all')}
              className="text-xs text-[#1677FF] hover:underline font-bold cursor-pointer"
            >
              ← Back to All Lots
            </button>
          </div>

          {watchedVehicles.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center mx-auto text-[#DC3545]">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#0B1F33]">No vehicles saved to your Watchlist yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Click the heart icon on any auction vehicle card in Explore to save it here and monitor live bidding progress.
              </p>
              <button
                onClick={() => setActiveTab('all')}
                className="px-4 py-2 bg-[#0B1F33] hover:bg-[#1677FF] text-white text-xs rounded-xl font-bold transition-colors cursor-pointer"
              >
                Browse Auction Inventory
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4">
              {watchedVehicles.map((vehicle) => {
                const isLive = vehicle.auctionStatus === 'live';
                const isWon = vehicle.auctionStatus === 'won';

                return (
                  <div
                    key={vehicle.id}
                    className="rounded-xl sm:rounded-2xl bg-white border border-slate-200 hover:border-[#1677FF]/50 transition-all shadow-xs hover:shadow-md overflow-hidden flex flex-col group min-w-0"
                  >
                    <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                      <img
                        src={vehicle.imageUrl}
                        alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                      />

                      {/* Status Badge */}
                      <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5">
                        {isLive ? (
                          <div className="flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-white/95 text-[#D97706] border border-[#F59E0B]/50 text-[9px] sm:text-[11px] font-bold font-mono shadow-xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-pulse" />
                            <span>LIVE</span>
                          </div>
                        ) : isWon ? (
                          <div className="flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-white/95 text-[#16A34A] border border-[#16A34A]/40 text-[9px] sm:text-[11px] font-bold shadow-xs">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>WON</span>
                          </div>
                        ) : (
                          <div className="px-1.5 sm:px-2 py-0.5 rounded-md bg-[#0B1F33]/80 text-white text-[9px] sm:text-[11px] font-medium max-w-[95px] sm:max-w-none truncate">
                            {vehicle.auctionDate}
                          </div>
                        )}
                      </div>

                      {/* Remove from Watchlist button */}
                      <button
                        onClick={() => toggleWatchlist(vehicle.id)}
                        className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 p-1.5 rounded-full bg-white/90 backdrop-blur text-[#DC3545] hover:bg-rose-50 transition-colors shadow-xs cursor-pointer"
                        title="Remove from Watchlist"
                      >
                        <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current text-[#DC3545]" />
                      </button>

                      {/* Auction House Strip */}
                      <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between gap-1 text-[9px] sm:text-[10px] text-white px-2 py-1 rounded-md sm:rounded-lg bg-[#0B1F33]/85 backdrop-blur">
                        <span className="truncate">{vehicle.auctionHouse}</span>
                        <span className="font-mono text-[#00A6A6] font-semibold shrink-0">
                          {vehicle.conditionScore}
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-3 min-w-0">
                      <div className="min-w-0">
                        <div className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate">
                          {vehicle.year} · {vehicle.mileageKm.toLocaleString()} km · {vehicle.fuelType}
                        </div>

                        <h3 className="text-xs sm:text-sm font-bold text-[#0B1F33] mt-0.5 group-hover:text-[#1677FF] transition-colors truncate">
                          {vehicle.make} {vehicle.model}
                        </h3>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5 truncate">
                          {vehicle.chassisVin}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-end justify-between gap-1">
                        <div>
                          <span className="text-[9px] sm:text-[10px] text-slate-500 block font-medium">
                            {isLive ? 'Current Bid' : 'Starting Bid'}
                          </span>
                          <div className="text-xs sm:text-sm font-extrabold text-[#0B1F33] font-mono tabular-nums leading-tight">
                            ¥{vehicle.currentBidJpy.toLocaleString()}
                          </div>
                        </div>
                        <div className="sm:text-right">
                          <span className="text-[9px] sm:text-[10px] text-slate-500 block">Est. Landed</span>
                          <span className="text-[10px] sm:text-[11px] font-bold text-[#00A6A6] font-mono tabular-nums">
                            KES {vehicle.estimatedLandedCostKes.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 pt-0.5">
                        <button
                          onClick={() => openVehicleDetail(vehicle.id)}
                          className="flex-1 py-2 px-2.5 bg-[#1677FF] hover:bg-[#1677FF]/90 text-white font-bold text-[11px] sm:text-xs rounded-lg sm:rounded-xl transition-all shadow-xs flex items-center justify-center gap-1 cursor-pointer min-w-0"
                        >
                          <span className="truncate">Workspace</span>
                          <ArrowRight className="w-3 h-3 shrink-0" />
                        </button>
                        <button
                          onClick={() => toggleWatchlist(vehicle.id)}
                          className="py-2 px-2 sm:px-2.5 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-[#DC3545] text-xs font-bold rounded-lg sm:rounded-xl transition-colors cursor-pointer border border-slate-200 shrink-0"
                          title="Remove from watchlist"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: ALL AUCTION INVENTORY GRID */}
      {activeTab === 'all' && (
        <div className="space-y-4">
          {/* Quick Notice if user has active watched vehicles */}
          {watchedVehicles.length > 0 && (
            <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between text-xs">
              <div className="flex items-center gap-2.5">
                <Heart className="w-4 h-4 fill-[#DC3545] text-[#DC3545] shrink-0" />
                <span className="text-[#0B1F33] font-semibold">
                  You are tracking <strong className="text-[#1677FF]">{watchedVehicles.length}</strong> vehicle{watchedVehicles.length > 1 ? 's' : ''} in your Saved Watchlist.
                </span>
              </div>
              <button
                onClick={() => setActiveTab('watchlist')}
                className="text-xs font-bold text-[#1677FF] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
              >
                <span>View Watchlist</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#0B1F33] uppercase tracking-wider">
                Available Auction Vehicles ({filteredVehicles.length})
              </h2>
              <p className="text-xs text-slate-500">
                Direct Japanese exporter inventory with real-time bidding availability
              </p>
            </div>
          </div>

          {filteredVehicles.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 space-y-3">
              <Gavel className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="text-sm font-bold text-[#0B1F33]">No vehicles match your criteria</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try adjusting your make or search term to discover more Japanese auction lots.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedMake('all');
                  setSelectedCategory('all');
                }}
                className="px-4 py-2 bg-[#0B1F33] hover:bg-[#1677FF] text-white text-xs rounded-lg font-bold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4">
              {filteredVehicles.map((vehicle) => {
                const isLive = vehicle.auctionStatus === 'live';
                const isWon = vehicle.auctionStatus === 'won';

                return (
                  <div
                    key={vehicle.id}
                    className="rounded-xl sm:rounded-2xl bg-white border border-slate-200 hover:border-[#00A6A6]/50 transition-all shadow-xs hover:shadow-md overflow-hidden flex flex-col group min-w-0"
                  >
                    {/* Photo Container */}
                    <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                      <img
                        src={vehicle.imageUrl}
                        alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                      />

                      {/* Status Badge */}
                      <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5">
                        {isLive ? (
                          <div className="flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-white/95 text-[#D97706] border border-[#F59E0B]/50 text-[9px] sm:text-[11px] font-bold font-mono shadow-xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] animate-pulse" />
                            <span>LIVE</span>
                          </div>
                        ) : isWon ? (
                          <div className="flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-white/95 text-[#16A34A] border border-[#16A34A]/40 text-[9px] sm:text-[11px] font-bold shadow-xs">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>WON</span>
                          </div>
                        ) : (
                          <div className="px-1.5 sm:px-2 py-0.5 rounded-md bg-[#0B1F33]/80 text-white text-[9px] sm:text-[11px] font-medium max-w-[95px] sm:max-w-none truncate">
                            {vehicle.auctionDate}
                          </div>
                        )}
                      </div>

                      {/* Watchlist Toggle Heart Button */}
                      <button
                        onClick={() => toggleWatchlist(vehicle.id)}
                        className={`absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 p-1.5 rounded-full backdrop-blur transition-all shadow-xs cursor-pointer ${
                          vehicle.isWatched
                            ? 'bg-white text-[#DC3545] ring-2 ring-[#DC3545]/30'
                            : 'bg-white/90 text-slate-600 hover:text-[#DC3545]'
                        }`}
                        title={vehicle.isWatched ? 'Remove from Watchlist' : 'Add to Watchlist'}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                            vehicle.isWatched ? 'fill-[#DC3545] text-[#DC3545]' : ''
                          }`}
                        />
                      </button>

                      {/* Auction House Strip */}
                      <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between gap-1 text-[9px] sm:text-[10px] text-white px-2 py-1 rounded-md sm:rounded-lg bg-[#0B1F33]/85 backdrop-blur">
                        <span className="truncate">{vehicle.auctionHouse}</span>
                        <span className="font-mono text-[#00A6A6] font-semibold shrink-0">
                          {vehicle.conditionScore}
                        </span>
                      </div>
                    </div>

                    {/* Vehicle Card Body */}
                    <div className="p-2.5 sm:p-3.5 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-3 min-w-0">
                      <div className="min-w-0">
                        <div className="text-[10px] sm:text-[11px] text-slate-500 font-medium truncate">
                          {vehicle.year} · {vehicle.mileageKm.toLocaleString()} km · {vehicle.fuelType}
                        </div>

                        <h3 className="text-xs sm:text-sm font-bold text-[#0B1F33] mt-0.5 group-hover:text-[#1677FF] transition-colors truncate">
                          {vehicle.make} {vehicle.model}
                        </h3>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5 truncate">
                          {vehicle.chassisVin}
                        </p>
                      </div>

                      {/* Financial Summary */}
                      <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-end justify-between gap-1">
                        <div>
                          <span className="text-[9px] sm:text-[10px] text-slate-500 block font-medium">
                            {isLive ? 'Current Bid' : 'Starting Bid'}
                          </span>
                          <div className="text-xs sm:text-sm font-extrabold text-[#0B1F33] font-mono tabular-nums leading-tight">
                            ¥{vehicle.currentBidJpy.toLocaleString()}
                          </div>
                        </div>
                        <div className="sm:text-right">
                          <span className="text-[9px] sm:text-[10px] text-slate-500 block">Est. Landed</span>
                          <span className="text-[10px] sm:text-[11px] font-bold text-[#00A6A6] font-mono tabular-nums">
                            KES {vehicle.estimatedLandedCostKes.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Card CTA: Electric Blue #1677FF Actions */}
                      <button
                        onClick={() => openVehicleDetail(vehicle.id)}
                        className="w-full py-2 px-2.5 bg-[#1677FF] hover:bg-[#1677FF]/90 text-white font-bold text-[11px] sm:text-xs rounded-lg sm:rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer ring-1 ring-[#1677FF]/30"
                      >
                        <span>VIEW VEHICLE</span>
                        <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* KRA Calculator Modal */}
      {showCalculator && (
        <KRACalculatorModal
          isOpen={showCalculator}
          onClose={() => setShowCalculator(false)}
        />
      )}

    </div>
  );
};
