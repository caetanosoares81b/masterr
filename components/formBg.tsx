
export const FormBg=({ children }: any)=>{


    return(
        <div className=" bg-slate-500">
            {children}

        </div>
    )
}

export const GlobalForm=({children}:any)=>{
    return( <div className='  rounded-lg md:w-[98%] md:p-5 lg:flex gap-5 items-start justify-center w-full'>
        {children}
         </div>)
}
