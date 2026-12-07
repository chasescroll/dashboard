import CustomText from '@/components/shared/general/Text';
import { Box } from "@chakra-ui/react";

type HandleLinksProps = {
    text: string;
    length?: number;
    showAll?: boolean;
}

const redirect = (url: string) => {
    const createElement = document.createElement('a');
    createElement.href = url;
    createElement.target = '_blank';
    createElement.click();
}
export const LinksHandler = ({ text, length = 130, showAll = true }: HandleLinksProps) => {
    const regex = /(https?:\/\/[^\s]+)/g; // Regular expression to match words starting with a pound sign
    const parts = text?.split(regex); // Split the text using the regex pattern

    if (!showAll) {
        const parts = text.substring(0, length).split(regex);
        if (parts) {
            return parts.map((part, index) => {
                if (part.match(regex)) {
                    return (
                        <Box width={'100%'} overflow={'hidden'} display={'flex'} flexWrap={'wrap'}  key={index.toString()}>
                            <span onClick={() => redirect(part)} style={{
                                fontFamily: 'DM-Medium',
                                color: 'blue',
                                width: '100%',
                                wordWrap: 'break-word'
                            }}>{part}</span>
                        </Box>
                    );
                }
                return <span key={index.toString()}>{part}</span>; // Preserve non-matched parts
            });
        }
        return <span>{text}</span>; // Return null if parts is undefined or null
    }


    // if (text.startsWith('http') || text.startsWith("www.")) {
    //     return (
    //         <a href={text} target='_blank' style={{ fontFamily:'DM-Medium', color:'blue'}}>{showAll ? text : text.substring(0, length)}</a>
    //     );
    // } else {
    //     return <span>{showAll ? text : text.substring(0, length)}</span> // Preserve non-matched parts
    // }
    if (parts) {
      return parts.map((part, index) => {
        if (part.match(regex)) {
          return (
            <a href={part} key={index.toString()} target='_blank' style={{ fontFamily:'DM-Medium', color:'blue'}}>{part}</a>
          );
        }
        return <span key={index.toString()} >{part}</span>; // Preserve non-matched parts
      });
    }
    return <span>{text}</span>; // Return null if parts is undefined or null
}
export const handleLinks = (text: string, showMore: boolean = true) => {
    if (!text) return null;
    const displayText = showMore ? text : text.length > 130 ? `${text.substring(0, 130)}...` : text;
    const regex = /(https?:\/\/[^\s]+|www\.[^\s]+)/g;
    const parts = displayText.split(regex);

    return (
      <>
        {parts.map((part, index) => {
          if (/^(https?:\/\/|www\.)/i.test(part)) {
            const href = part.startsWith("http") ? part : `https://${part}`;
            return (
              <a
                key={index.toString()}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: "underline", wordBreak: "break-all" }}
              >
                {part}
              </a>
            );
          }
          return <span key={index.toString()}>{part}</span>;
        })}
      </>
    );
  };

function LinkExtractor({ text }: { text:string }) {
    const extractLinks = (text: string) => {
      const regex = /(https?:\/\/[^\s]+)/g;
      return text.match(regex) || [];
    };
  
    const links = extractLinks(text);
  
    return (
      <div>
        {links.map((link, index) => (
          <CustomText fontFamily={'DM-Regular'} fontSize={'15px'} key={index.toString()}>
            <a key={index} href={link} target="_blank" rel="noopener noreferrer">
            {link}
          </a>
          </CustomText>
        ))}
      </div>
    );
  }
  
  export default LinkExtractor;
  