




  //interval day schedule      
  // only for hub api, date format, is not ISO YYYY/MM/DD, must convert unix time               
  async function prepare_streaming_url(){ 


    // do not reset to 0, because I need add multiple search result togeter.
    //u n i q u e_org_root_url_array = []
    //l a y e  r_url_array = []
    //s e r v e r_url_array = []


    _search_data_content = $('#search_data').val().toLowerCase().trim();   // .trim()  Removes only leading & trailing whitespaces;
    console.log('search  --->  ', _search_data_content)
    update_url_parameter('search_data', _search_data_content);
    document.getElementById("title").innerHTML = _search_data_content;



    // must convert YYYY-MM-DD to unix time (millisec) 15 digital 
    var start_date_unix = Date.parse($('#start_date').val().trim())
    // must convert YYYY-MM-DD to unix time (millisec) 15 digital 
    var end_date_unix = Date.parse($('#end_date').val().trim())
    var interval_days = Number($('#interval_days').val())
    var type_of_service_string = encodeURIComponent($('#type_of_service').val().trim())
   
              
    // sample "https://hub.arcgis.com/api/search/v1/collections/all/items?filter=((type IN ('CSV Collection', CSV, 'Feature Collection', 'Feature Layer', 'Feature Service', 'File Geodatabase', GeoJSON, GeoJson, 'KML Collection', KML, Shapefile, 'Stream Service', Table, 'Image Service'))) AND ((openData=true))&limit=12&startindex=13"

    // sample: https://hub.arcgis.com/api/search/v1/collections/all/items?filter=((type IN ('Hub Site Application', 'Site Application'))) AND ((openData=true)) AND ((modified BETWEEN 1769932800000 AND 1770191999999))&limit=12&startindex=13
          // sample: &filter=((type IN ('Hub Site Application', 'Site Application'))) AND ((openData=true))
          // sample:    AND ((modified BETWEEN 1769932800000 AND 1770191999999))
          ___url_getJson ="https://hub.arcgis.com/api/search/v1/collections/all/items?"
          
          ___url_getJson += "filter=((type IN (" + type_of_service_string + ")))"
          
          
          
          if (_search_data_content){
            ___url_getJson += " AND ((title IN (" + _search_data_content + ")))"
          }


          // modified
          //___url_getJson += " AND ((modified BETWEEN " + start_date_unix + " AND " + end_date_unix + "))"
          // created
          //___url_getJson += " AND ((created BETWEEN " + start_date_unix + " AND " + end_date_unix + "))"
          
          var interval_day_url 
          var one_day_ms = 24 * 60 * 60 * 1000;
          var interval_ms = interval_days * one_day_ms;


          if (interval_days > 0) {
                    // 1, 2,...
                    console.log("interval_days", interval_days)

                    for (var current_date_unix = start_date_unix;
                        current_date_unix <= end_date_unix;
                        current_date_unix += interval_ms) {

                        var interval_start_date_unix = current_date_unix
                        var interval_end_date_unix = current_date_unix + interval_ms

                         var interval_start_date_ISO = new Date(interval_start_date_unix).toISOString().split('T')[0];
                         var interval_end_date_ISO = new Date(interval_end_date_unix).toISOString().split('T')[0];
                        

                        interval_day_url =  ___url_getJson + " AND ((created BETWEEN " + interval_start_date_unix + " AND " + interval_end_date_unix + "))"
                        console.log('from', interval_start_date_ISO, 'to', interval_end_date_ISO)
                        
                        $("#counter_label3").text('from-' + interval_start_date_ISO + ' to-' + interval_end_date_ISO)
                        await start_streaming(interval_day_url)


                        // only run if  user clicked the stop button, killed streaming 
                        if (stop_search_status){
                          break; // break for loop
                        }


                    }//for


          } else {
                      // 0
                      interval_day_url =  ___url_getJson + " AND ((created BETWEEN " + start_date_unix + " AND " + end_date_unix + "))"
                      console.log(' interval is 0,  only run 1 round ', interval_day_url)
                      await start_streaming(interval_day_url)
          }

        
       

       

  }





                   
async function start_streaming(_next_page_url){
                       
        stop_search_status = false;
      
        // each time user click search button, start new streaming, let total accumulate..
        // by comment out this line
        //input_current = [];  

        // display do not show historical 
        empty_last_time_result()
        $('#counter_label').text('searching...');
        
        
        var _this_page_raw_return = {} 
       
        

        // first time ajax only need total site number, not using the data
        try{
              // first try
              _this_page_raw_return = await ajax_getjson_common(_next_page_url);
              console.log('1 try - - this page raw return', _this_page_raw_return)
              __total_item_count = _this_page_raw_return.numberMatched;

        } catch {

             try {
                  // 2nd try with more time
                  _this_page_raw_return = await ajax_getjson_common_custom_timeout(_next_page_url, 5555);
                  console.log('2nd try more time - - this page raw return', _this_page_raw_return)
                  __total_item_count = _this_page_raw_return.numberMatched;

             } catch {


               try {
                 // 3rd try proxy
                 _this_page_raw_return = await ajax_proxy_only(_next_page_url, 5555);
                 console.log('3rd try proxy - - this page raw return', _this_page_raw_return)
                 __total_item_count = _this_page_raw_return.numberMatched;

               } catch {

                // after 3 try, still not work, just skip this loop return null.
                    return null
               }

             }

        }


        
        var loop = Math.ceil(__total_item_count / 10 )
        console.log("total loop needed is : ", loop)

        for (i = 0; i < (loop);  i++){ 

            // this is previous loop data
            // only for hub api,  .features
            if ((_this_page_raw_return) && (_this_page_raw_return.features)){ // only for hub api,  .features
              // only for hub api,  .features
              
              __this_page_array = await convert_rawJson_to_jsonArray(_this_page_raw_return.features);
              standard_json_to_html(__this_page_array)

              // only for show user downloading progress, with latest result on top,
              if (__this_page_array){
                input_current = __this_page_array.concat(input_current);
              }
             
              // for count of item
              display_count_info('', input_current.length, __total_item_count, 'counter_label')
              // for count of loop
              display_count_info('', i, loop, 'counter_label2')

            } else {

                console.log(" last loop is bad, nothing get back, just skip it, go next one")

            }// if
            
            
              

            // sometimes, this page is bad, nothing get, next page isn't available,
            // keep trying this page, until get nextPage url
            if (_this_page_raw_return){

              // last page, does not have .next
              if (_this_page_raw_return.links){
                 
                  _next_page_url = ''
                  for (let j = 0; j < _this_page_raw_return.links.length; j++) {
                    if (_this_page_raw_return.links[j].rel == 'next'){
                      _next_page_url = _this_page_raw_return.links[j].href
                    }//if
                  }//for

                  if (_next_page_url){
                    _this_page_raw_return = await ajax_getjson_common(_next_page_url);
                  } else {
                    console.log('you reach last page, there is no NEXT Page.', _this_page_raw_return.links)
                    break; // for loop
                  }

              }

            } else {
              i = i - 1
              _this_page_raw_return = await ajax_getjson_common(_next_page_url);
            }



            // only run if  user clicked the stop button, killed streaming 
            if (stop_search_status){
              break; // break for loop
            }
                       
        } // for pages
               
        
        console.log(' stream ended, final showing ----###--- ',  input_current)
        // when streaming ended, update the final result , show partial result for what we already have 
        show_current(input_current)


        
        // url  ...&sfilter_by=xxx,  always, all time show filtered results
        filter_result_by_filter_by()
    
}
                   
        



// - - -  convert raw json to standard array for display in html  - - - 
    

// only for hub, atlas

/**/
// any source csv will fit into only 3 column, 
// name, org, url  
var _name_candidate // not layer property, human readable org name,must get by orgId > portal > name ( if no orgID, then use owner name )  
var _orgName_candidate // not layer property, serical number or domain name.

var _serialNo_domain_name // not layer property, serical number or domain name.

var _url_candidate // is one of layer properties
// these 2 are not input to core 3 column, but needed for org name. 
var _orgId_candidate // is one of layer properties
var _owner_candidate // is one of layer properties
var _source_candidate // is one of layer properties, 
var _accessInformation_candidate // is one of layer properties,

var _created
var _modified



var _serial_number
var _service_number
var _any_instance
var _domain_candidate

var urlObject
var start_position
var urlExistsOrNot
var this_element


  // only for streaming, 
  // only for hub api,
  // this is different from static
   async function convert_rawJson_to_jsonArray(raw_json_array){

        var _this_pageStandardArray = []

        console.log("before convert raw raw_json_array", raw_json_array)

        for (let i = 1; i < raw_json_array.length; i++) {
        

         // must reset to empty for each loop
          _name_candidate = ""
          _orgName_candidate = ""
          _serialNo_domain_name = ""
          _url_candidate = ""
          
          _owner_candidate = ""
          _orgId_candidate = ""
          _source_candidate = ""
          _accessInformation_candidate = ""

           _created = 0
          _modified = 0
          
          _serial_number = ""
          _service_number = ""
          _any_instance = ""
          _domain_candidate = ""

          urlObject = ""
          start_position = ""
          urlExistsOrNot = ""
          this_element = ""
          // must reset to empty for each loop



          _url_candidate = raw_json_array[i].properties.url; 
          // never to lower case, because it will mess up 16 serial number
          //if (_url_candidate){ _url_candidate = _url_candidate.toLowerCase()}
          _owner_candidate = raw_json_array[i].properties.owner; // owner means a real person, who upload this feature server or layer
          _orgId_candidate = raw_json_array[i].properties.orgId; // half of orgId is empty
          // use this URL to look up org name by orgId https://www.arcgis.com/sharing/rest/portals/<orgId>?f=json
          
          _source_candidate = raw_json_array[i].properties.source; // source means the origin of the data
          _accessInformation_candidate = raw_json_array[i].properties.accessInformation; // access information for the layer
           
          
          _created = new Date(raw_json_array[i].properties.created).toISOString().split('T')[0]
          _modified = new Date(raw_json_array[i].properties.modified).toISOString().split('T')[0]

          // undefined.includes cause error, must use and 
        if (_url_candidate && _url_candidate.includes("/rest/services")){
            
            
            
            start_position = _url_candidate.indexOf("/rest/services")
            _url_candidate = _url_candidate.substring(0,start_position) + "/rest/services"
            urlExistsOrNot = standard_array.some(item => item["url"] == _url_candidate); 
          if (urlExistsOrNot){
              // exist, skip, nothing to do
            } else {
              // not exist, add new



            // convert orgId to org-name 
            if (_orgId_candidate){
                var org_name_response = await ajax_getjson_common("https://www.arcgis.com/sharing/rest/portals/" + _orgId_candidate + "?f=json");
                
                if (org_name_response.name){
                  _orgName_candidate = org_name_response.name
                }
                if (org_name_response.orgUrl){
                  _orgName_candidate += " " + org_name_response.orgUrl 
                }

                /*  
                // not use, too much info, only use name and orgUrl
                if (org_name_response.orgPhone){
                  name += " {" + org_name_response.orgPhone + "}"
                }
                   */
                // not use, too much info, only use name and orgUrl
                if (org_name_response.orgEmail){
                  _orgName_candidate += " Email: " + org_name_response.orgEmail
                }
               
                
            }//if 

              
            if (_orgName_candidate){

                      // if org name exist, then only use it. ignore others.
                      _name_candidate = _orgName_candidate

            } else {

                // org name is not exist, then use combination of all others. 
                _name_candidate = "";
                
                
                
                if (_owner_candidate){

                  // half of layer or servers has no orgId, then use owner name as name, 
                  // owner means a real person, who upload this feature server or layer
                  _name_candidate += " Owner: " + _owner_candidate

                } 

               
                
                if (_source_candidate){
                  _name_candidate += " Source: " + _source_candidate
                }
                
                if (_accessInformation_candidate){
                  _name_candidate += " AccessInfo: " + _accessInformation_candidate
                }

                 if (_orgId_candidate){

                  // for some reason, failed to get org name by orgId, then use orgId as name
                  // this should be rare.
                  _name_candidate += " orgId: " + _orgId_candidate

                } 
           
            }


              
             // fix bug, coeur d'Alene tribe
              // and other special char should be removed.
              if (_name_candidate.includes("'")){
                  _name_candidate = _name_candidate.replace("'","`");
              } else if (_name_candidate.includes("\\")){
                  // _name_candidate = _name_candidate.replace("\\", "");
              } else if (_name_candidate.includes("\/")){
                  // _name_candidate = _name_candidate.replace("\/","");
              } else if (_name_candidate.includes(",")){
                // comma must be removed 
                  // _name_candidate = _name_candidate.replace(","," ");
              }
              
              
              

              
              // get arcgis rest serverice instance name, 
              _serial_number = get_serial_no_from_url(_url_candidate)
              _service_number = get_service_no_from_url(_url_candidate)
              _domain_candidate = get_domain_name_from_url(_url_candidate)
              _any_instance = get_instance_name_from_url(_url_candidate)

              // online
              if (_serial_number){
               // online

                        // 1st priority serial number
                        _serialNo_domain_name = _serial_number

                        // 2nd priority, services is not default
                        if ((_service_number !== "services") || (_service_number === "tiles")) {
                          _serialNo_domain_name = _serial_number + "/" + _service_number
                        }
                  


                // portal
              } else {
                // portal

                        _serialNo_domain_name = _domain_candidate
                      
                        if (_any_instance !== "arcgis"){
                          _serialNo_domain_name = _domain_candidate + "/" + _any_instance
                        }

                       
              }
              

              this_element = {
                      "name":_name_candidate,
                      "org":_serialNo_domain_name,  
                      "url":_url_candidate,
                      "created":_created,
                      "modified":_modified
                    }



              
              if (_serial_number){
                        // 32 serial number do not works, so ignore 32
                        if (_serial_number.length < 17){
                            standard_array.push(this_element)  
                        }//if 32
              } else {
                        standard_array.push(this_element) 
              }//if


           

              _this_pageStandardArray.push(this_element)
              
            }
          }//if r e s t / s e r v i c e s

        }//for



        console.log("after convert standard array", _this_pageStandardArray)
        return _this_pageStandardArray
      }





//  - - -  end  - - -  convert raw json to standard array for display in html  - - - 
    
















