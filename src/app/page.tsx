
import ChatContainer from "@/components/ChatContainer";
import UploadContainer from  "@/components/UploadContainer"


export default function Home() {
  return (
    <>
      <div className="h-screen w-screen bg-linear-to-r from-blue-100 to-yellow-50">
        <div className="flex flex-row h-full w-full">
          {/* //模块一 左侧 */}
          <div className="w-1/3 border-r-2 border-black border-dashed h-full">
            <UploadContainer/>
          </div>
          {/* //模块二 右侧 */}
          <div className="w-2/3 h-full">
            <ChatContainer/>

          </div>
        </div>


        {/* <Button>Click me</Button> */}
      </div>


    </>
  );

}












