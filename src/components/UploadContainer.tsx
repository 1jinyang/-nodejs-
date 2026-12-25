'use client'

import type { FileModal } from '@/db/schema'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import React, { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'

//上传组件
const UploadContainer = () => {

  //创建query客户端
  const queryClient = useQueryClient()

  //读数据
  const { data: files, isLoading, isError: listFailed } = useQuery({
    queryKey: ['files'], 
    queryFn: () => {
      return axios.post<FileModal[]>('/get-files')
    }
  })

  //写数据
  const { mutate, isPending, isSuccess, error } = useMutation({
    mutationFn: (file: File) => {

      const formData = new FormData()
      formData.append('file', file)
      return axios.post('/api/upload', formData)
    },
    onSuccess: (res) => {
      console.log('upload success:', res.data)
      queryClient.invalidateQueries({ queryKey: ['files'] })
    },
  })

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length) mutate(acceptedFiles[0])
  }, [mutate])

  const { getRootProps, getInputProps } = useDropzone({ onDrop, disabled: isPending })





  return (
    <div className='h-full w-full flex flex-col justify-center items-center' >
      <div>
        <div
          className='border-2 border-dashed border-gray-400 rounded-lg p-4 mt-20 w-[85%]'
          {...getRootProps()}
        >
          <input {...getInputProps()} />

          <p
            className='text-center text-gray'
          >
            点击上传或者拖动文件到此</p>
        </div>
        {isPending && <p className='text-blue-600 mt-3'>上传中…</p>}
        {isSuccess && <p className='text-green-600 mt-3'>上传成功</p>}
        {error && <p role="alert" className='text-red-600 mt-3'>
          {(axios.isAxiosError(error) && error.response?.data?.message) || '上传失败，请稍后重试'}
        </p>}
      </div>

      {
        listFailed ? <p role="alert">文件列表加载失败</p> :
        isLoading ? <p>加载中…</p> :
          files?.data.map((file:FileModal) => (
            <p className='text-center text-sm mt-w-[80%]' key={file.id}>{file.file_name}</p>
          ))
      }
    </div >
  )
}

export default UploadContainer



















