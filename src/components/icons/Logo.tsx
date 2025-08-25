export function Logo(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path 
        d="M22.9,11.1C21.4,9.6,19.3,8.5,17,8.5C13.4,8.5,10.5,11.4,10.5,15c0,3.6,2.9,6.5,6.5,6.5c2.3,0,4.4-1.1,5.9-2.9" 
        stroke="currentColor" 
        strokeWidth="3" 
        strokeLinecap="round" 
        strokeLinejoin="round" />
      <path 
        d="M17,15l3.5,3.5L25,14" 
        stroke="currentColor" 
        strokeWidth="3" 
        strokeLinecap="round" 
        strokeLinejoin="round" />
    </svg>
  );
}
