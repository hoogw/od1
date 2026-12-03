          




    
                    (function($){
                               
                                 init_global_var()
                                
                                 
                                
                                 init_ui_event_handler(); // general use include download csv, search
                                 init_ui_event_handler_for_list_only(); // special for list only 



                            
                  

                                 // Works, but not use, (directly download .csv file)
                                 //csvUrl2json(sample_csv_url)
                                 // Works, but not use,  (directly download csv.zip file)
                                 //stream_zip_by_url(sample_csv_zip_url)
                                 // in use, (download json array by url)
                                 getJsonArrayByUrl(in_use_json_array_url)
                                 


                                 

                                 
                  })(jQuery);