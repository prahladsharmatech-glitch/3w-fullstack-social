import { NavLink } from 'react-router-dom';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import ExploreOutlinedIcon from '@mui/icons-material/ExploreOutlined';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ChatBubbleIcon from '@mui/icons-material/ChatBubble';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';

const MOBILE_NAV = [
  { label: 'Home', to: '/', icon: HomeOutlinedIcon, end: true },
  { label: 'Explore', to: '/explore', icon: ExploreOutlinedIcon },
  { label: 'Chat', to: '/chat', icon: ChatBubbleOutlineIcon, activeIcon: ChatBubbleIcon },
  { label: 'Saved', to: '/saved', icon: BookmarkBorderIcon },
  { label: 'Profile', to: '/profile', icon: PersonOutlineIcon },
];

export default function BottomNavigation() {
  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      {MOBILE_NAV.map(({ label, to, icon: Icon, activeIcon: ActiveIcon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `bottom-nav__item${isActive ? ' bottom-nav__item--active' : ''}`
          }
        >
          {({ isActive }) => {
            const DisplayIcon = isActive && ActiveIcon ? ActiveIcon : Icon;
            return (
              <>
                <DisplayIcon sx={{ fontSize: 22 }} />
                <span>{label}</span>
              </>
            );
          }}
        </NavLink>
      ))}
    </nav>
  );
}
