/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/thanayama.png'
import { UilFacebookF } from '@iconscout/react-unicons';
import { UilLinkedinAlt } from '@iconscout/react-unicons';
import {UilEnvelope} from '@iconscout/react-unicons';
import thanayama from '../assets/thanayama.png';
import skyheaven from '../assets/Logo.webp';


// Define the path to your image as a type
// interface FooterProps {
//   logoPath: string;
// }

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  const [currentLogo, setCurrentLogo] = useState<string>(thanayama);

  useEffect(() => {
    const storedUserId = localStorage.getItem('user_id');
    if (storedUserId === '1') {
      setCurrentLogo(skyheaven);
    } else {
      setCurrentLogo(thanayama);
    }
  }, []);
 

  return (
    <footer className="text-gray-200 bg-cyan-950">
      <div className="container px-4 mx-auto">
        <div className="py-16">
          <div className="text-center">
            <img 
              src={currentLogo} 
              className="object-contain mx-auto w-36 h-28" 
              alt="Thanayama Logo" 
            />
            <p className="max-w-xl mx-auto mt-8 text-slate-400">
              Discover a Range of Exceptional Services Tailored to Enhance Your Experience
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-400">
        <div className="container px-4 py-8 mx-auto">
          <div className="flex flex-col items-center justify-between md:flex-row">
            <div className="mb-4 text-center md:text-left md:mb-0">
              <p className="text-gray-400">
                © {currentYear} Thanayama. Design & Develop with by{' '}
                <Link 
                  to="https://knowebsolutions.com/" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-violet-400"
                >
                  knowebsolutions
                </Link>.
              </p>
            </div>

            <div className="mt-8 md:col-span-6 md:mt-0">
                                <ul className="text-center list-none md:text-end">
                                    
                                    <li className="inline ms-1"><Link to="https://www.linkedin.com/company/knowebsolutions/" target="_blank"
                                        className="inline-flex items-center justify-center w-8 h-8 text-base font-normal tracking-wide text-center align-middle transition duration-500 ease-in-out border border-gray-600 rounded-md hover:border-violet-600 dark:hover:border-violet-600 hover:bg-violet-600 dark:hover:bg-violet-600 "><UilLinkedinAlt className="align-middle" title="facebook" /></Link></li>
                                            
                                    <li className="inline ms-1"><Link to="https://www.facebook.com/profile.php?id=61563836600897" target="_blank"
                                        className="inline-flex items-center justify-center w-8 h-8 text-base font-normal tracking-wide text-center align-middle transition duration-500 ease-in-out border border-gray-600 rounded-md hover:border-violet-600 dark:hover:border-violet-600 hover:bg-violet-600 dark:hover:bg-violet-600"><UilFacebookF className="align-middle" title="facebook" /></Link></li>
                                   
                                    <li className="inline ms-1"><Link to="info@knowebsolutions.com​"
                                        className="inline-flex items-center justify-center w-8 h-8 text-base font-normal tracking-wide text-center align-middle transition duration-500 ease-in-out border border-gray-600 rounded-md hover:border-violet-600 dark:hover:border-violet-600 hover:bg-violet-600 dark:hover:bg-violet-600"><UilEnvelope className="align-middle" title="facebook" /></Link></li>
                                   
                                </ul>
                            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;