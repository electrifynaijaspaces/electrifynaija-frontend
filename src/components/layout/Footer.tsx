import { Zap, Mail, Phone, MapPin } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-surface-900 border-t border-white/5 dark">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <img src="/logo-lime-horizontal.png" alt="Electrify Naija" className="h-8 mb-4" />
            <p className="text-white/50 text-sm leading-relaxed max-w-xs">
              Nigeria's leading solar installation service. Affordable, reliable, and built for
              every home and business.
            </p>
            <p className="text-white/30 text-xs mt-6">6-month warranty on all packages.</p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Services</h4>
            <ul className="space-y-2.5">
              {['Solar Packages', 'Solar Products', 'Custom Quote', 'Installation', 'Maintenance'].map((item) => (
                <li key={item}>
                  <a 
                    href={item === 'Solar Products' ? '/#products' : '#'} 
                    className="text-white/50 hover:text-brand-lime text-sm transition-colors"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2.5 text-sm text-white/50">
                <Mail size={14} className="text-brand-blue shrink-0" />
                hello@electrifynaija.com
              </li>
              <li className="flex items-center gap-2.5 text-sm text-white/50">
                <Phone size={14} className="text-brand-blue shrink-0" />
                +234 800 000 0000
              </li>
              <li className="flex items-start gap-2.5 text-sm text-white/50">
                <MapPin size={14} className="text-brand-blue shrink-0 mt-0.5" />
                Lagos, Nigeria
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/30 text-xs">
            © {new Date().getFullYear()} Electrify Naija. All rights reserved.
          </p>
          <div className="flex items-center gap-1 text-white/30 text-xs">
            <Zap size={12} className="text-brand-lime" />
            Powering Nigeria, one home at a time.
          </div>
        </div>
      </div>
    </footer>
  )
}
