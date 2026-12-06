/* Landing page: the four cities at night (canvas) above an airport departures board.
   Heights follow the real towers (1 unit ≈ 2.1 m). The board's letters flip into place each time the page is shown. */
(function(){
const SH3D=new Image();SH3D.src='sh3d.webp',HK3D=new Image();HK3D.src='hk3d.webp',SZ3D=new Image();SZ3D.src='sz3d.webp';
// Hong Kong, same idea: ICC, The Center, Bank of China and Two IFC baked from 3D models (x, top, kind) and their beacon tips
const HKW=[46,7.2,5,48,7.2,5,64,5.1,5,66,5.1,5,48,15.5,5,50,15.5,4,58,7.2,5,56,17.6,5,38,21.8,5,60,11.3,4,62,11.3,4,44,15.5,5,52,21.8,4,54,21.8,5,42,19.7,5,44,19.7,5,110.2,51.5,5,105.8,19.9,5,108,19.9,4,94.8,103.5,4,110.2,73.8,5,94.8,49.6,4,108,88.6,4,110.2,88.6,4,92.6,36.6,4,94.8,36.6,5,94.8,23.6,5,97,23.6,4,83.8,27.3,5,86,25.5,4,88.2,25.5,4,88.2,32.9,5,88.2,64.5,4,86,55.2,4,83.8,23.6,4,86,23.6,5,97,92.3,5,110.2,84.9,5,112.4,84.9,4,92.6,90.5,5,94.8,90.5,4,105.8,77.5,5,108,77.5,4,86,60.8,4,88.2,60.8,5,108,23.6,4,90.4,27.3,4,92.6,27.3,5,103.6,10.6,4,105.8,10.6,4,90.4,23.6,5,92.6,23.6,5,88.2,62.6,5,101.4,107.2,4,103.6,107.2,5,83.8,62.6,4,128,56.5,2,130,56.5,2,128,10.8,2,148,29.8,3,150,29.8,3,136,12.7,3,134,31.7,3,136,31.7,2,150,8.9,3,156,8.9,2,136,66,3,146,31.7,2,148,31.7,2,156,24.1,3,158,24.1,3,142,8.9,3,144,8.9,3,152,14.6,3,128,52.7,2,130,52.7,2,158,10.8,3,138,24.1,2,140,24.1,2,138,12.7,2,140,12.7,2,144,48.9,3,146,48.9,3,154,8.9,2,132,31.7,3,134,31.7,3,134,69.8,3,130,12.7,2,132,12.7,2,138,14.6,3,128,8.9,3,136,39.4,3,146,12.7,3,144,8.9,2,146,10.8,2,156,26,3,158,26,2,136,24.1,3,130,60.3,2,132,60.3,2,136,41.2,3,160,10.8,3,142,47,3,134,8.9,3,136,8.9,3,152,35.5,2,154,35.5,3,130,52.7,2,128,54.6,3,140,39.4,3,142,39.4,2,191,113.6,3,192.8,113.6,5,198.2,109.5,2,200,109.5,5,205.4,87,3,203.6,41.9,2,203.6,13.2,3,205.4,13.2,3,194.6,113.6,3,196.4,113.6,3,200,168.9,5,201.8,168.9,5,212.6,91.1,3,214.4,91.1,3,209,146.3,2,200,78.8,2,196.4,56.2,5,191,41.9,5,189.2,87,2,187.4,62.4,5,189.2,62.4,2,196.4,25.5,5,192.8,136.1,5,194.6,136.1,3,196.4,158.6,3,191,156.6,5,192.8,156.6,2,203.6,39.9,2,196.4,39.9,3,201.8,150.4,3,203.6,150.4,2,192.8,19.4,3,201.8,97.2,3,214.4,66.5,3,209,54.2,2,187.4,37.8,5,189.2,37.8,5,201.8,101.3,2,203.6,101.3,2,203.6,132,5,203.6,50.1,3,205.4,50.1,5,203.6,160.7,3,200,84.9,2,201.8,84.9,5,191,84.9,2,185.6,74.7,2,196.4,160.7,3,200,9.2,2,201.8,132,2,191,162.7,3,203.6,21.4,5,194.6,84.9,5,196.4,84.9,5,189.2,70.6,3,191,70.6,2,192.8,25.5,2,198.2,140.2,3,196.4,21.4,5,198.2,21.4,5,189.2,142.2,5,191,15.3,2,210.8,44,5,212.6,56.2,2,198.2,15.3,3,207.2,117.7,2,194.6,125.9,5,189.2,130,5,191,130,2,201.8,160.7,2,203.6,160.7,5,187.4,146.3,3,189.2,146.3,3,191,62.4,2,192.8,62.4,5,205.4,115.6,5,189.2,17.4,3,191,17.4,3,189.2,156.6,3,191,156.6,3,192.8,62.4,2,200,99.2,2,201.8,99.2,3,205.4,117.7,3,187.4,111.5,5,187.4,52.2,2,189.2,52.2,5,194.6,152.5,3,196.4,152.5,2,209,97.2,5,207.2,138.2,5,207.2,93.1,3,209,93.1,3,192.8,121.8,3,194.6,121.8,3,191,19.4,3,187.4,119.7,2,187.4,134.1,2,194.6,13.2,5,196.4,13.2,3,207.2,109.5,5,205.4,54.2,5,194.6,144.3,2,185.6,103.3,5,205.4,21.4,3,207.2,21.4,5,212.6,107.4,5,214.4,107.4,5,210.8,74.7,2,212.6,74.7,5,194.6,74.7,3,187.4,160.7,3,210.8,17.4,2,212.6,17.4,2,196.4,123.8,2,196.4,101.3,3,198.2,101.3,2,189.2,136.1,3,201.8,95.2,2,203.6,95.2,3,187.4,23.5,3,214.4,52.2,5,216.2,52.2,3,187.4,113.6,5,189.2,113.6,2,189.2,58.3,5,196.4,152.5,3,198.2,152.5,5,207.2,37.8,2,192.8,166.8,3,201.8,76.7,5,203.6,76.7,3,205.4,46,2,201.8,115.6,2,205.4,76.7,3,196.4,68.5,5,198.2,68.5,2,191,168.9,2,192.8,168.9,3,185.6,48.1,3,187.4,48.1,2,209,37.8,2,191,58.3,2,192.8,58.3,3,209,70.6,5,210.8,156.6,3,207.2,103.3,3,203.6,66.5,3,205.4,66.5,2,198.2,144.3,3,210.8,123.8,2,212.6,123.8,3,196.4,9.2,5,198.2,9.2,2,196.4,80.8,2,198.2,80.8,2,191,11.2,2,192.8,11.2,5,198.2,72.6,5,200,72.6,3,187.4,101.3,5,196.4,52.2,2,198.2,52.2,2,203.6,138.2,2,205.4,138.2,2,207.2,111.5,3,209,111.5,2,192.8,123.8,5,194.6,123.8,2,203.6,31.7,2,198.2,64.4,5,214.4,89,5,198.2,160.7,3],HKK={2:[1.4,.6,'255,214,150'],3:[1.4,.6,'255,226,180'],4:[1.3,.55,'235,242,255'],5:[1.3,.55,'255,238,205']},HKB=[[144.9,175],[153.6,175],[97.9,164.8],[199.8,196.2],[40.2,230],[69.2,230]];
// Shenzhen: the same, Shun Hing Square, KK100, Ping An and the China Resources Tower (x, top, kind) and their beacon tips
const SZW=[393,92.7,2,394.8,92.7,5,387.6,22.6,3,389.4,22.6,3,411,149.6,2,412.8,149.6,3,414.6,48.9,5,407.4,79.5,3,416.4,59.8,3,418.2,59.8,3,412.8,29.1,5,385.8,123.3,3,387.6,123.3,2,414.6,108,2,416.4,108,5,389.4,97,5,391.2,97,5,384,125.5,5,402,13.8,3,403.8,13.8,2,393,140.8,2,414.6,13.8,2,391.2,72.9,2,389.4,90.5,3,385.8,55.4,5,387.6,55.4,5,385.8,164.9,3,412.8,138.7,2,414.6,138.7,3,412.8,75.1,5,387.6,97,2,389.4,97,2,407.4,55.4,5,409.2,55.4,5,385.8,125.5,3,391.2,164.9,3,407.4,22.6,5,409.2,68.6,2,416.4,24.8,2,387.6,110.2,2,416.4,57.6,5,384,121.1,2,385.8,121.1,3,389.4,154,5,393,88.3,2,394.8,88.3,5,385.8,77.3,3,412.8,154,2,411,51,5,412.8,51,3,414.6,123.3,3,402,143,2,403.8,143,3,416.4,97,5,400.2,22.6,2,402,22.6,2,384,20.4,3,382.2,33.5,2,384,33.5,2,389.4,129.9,3,391.2,136.5,3,393,136.5,5,389.4,134.3,3,385.8,101.4,2,414.6,154,5,416.4,154,5,393,86.1,2,416.4,92.7,2,418.2,92.7,5,393,123.3,2,394.8,123.3,5,385.8,86.1,2,387.6,86.1,3,414.6,164.9,5,393,103.6,5,394.8,103.6,2,389.4,158.4,2,391.2,158.4,2,409.2,31.3,5,411,134.3,5,414.6,88.3,3,411,147.4,3,391.2,51,3,393,51,2,384,77.3,2,385.8,77.3,2,411,121.1,3,412.8,121.1,2,407.4,86.1,5,393,101.4,2,394.8,101.4,3,412.8,121.1,3,414.6,121.1,5,391.2,110.2,3,393,110.2,5,409.2,162.8,3,411,162.8,3,384,97,5,414.6,62,2,416.4,42.3,2,384,127.7,3,385.8,127.7,2,387.6,77.3,3,389.4,77.3,2,382.2,48.9,3,384,48.9,2,411,143,5,412.8,143,3,411,20.4,3,385.8,51,5,387.6,51,5,412.8,57.6,5,407.4,154,3,409.2,154,5,407.4,156.2,5,382.2,46.7,5,385.8,24.8,2,387.6,24.8,2,407.4,9.4,2,387.6,125.5,3,385.8,75.1,3,412.8,108,3,414.6,136.5,2,407.4,145.2,2,409.2,145.2,5,409.2,138.7,3,416.4,112.4,2,382.2,62,3,402,11.6,3,403.8,11.6,5,384,147.4,2,387.6,42.3,3,416.4,37.9,2,418.2,37.9,5,409.2,59.8,2,384,13.8,5,385.8,13.8,3,385.8,114.6,2,416.4,20.4,3,385.8,138.7,2,387.6,138.7,3,412.8,31.3,5,416.4,116.8,2,418.2,116.8,3,412.8,9.4,3,382.2,81.7,5,384,81.7,5,411,59.8,5,391.2,13.8,3,393,13.8,5,412.8,51,3,414.6,51,5,387.6,149.6,3,389.4,149.6,2,385.8,136.5,2,387.6,136.5,2,391.2,70.8,3,400.2,20.4,5,402,20.4,2,407.4,164.9,3,409.2,164.9,2,412.8,79.5,5,391.2,118.9,5,382.2,88.3,5,412.8,83.9,2,414.6,83.9,3,385.8,81.7,2,411,156.2,3,412.8,156.2,3,409.2,154,2,411,154,2,412.8,118.9,5,409.2,114.6,5,411,114.6,2,384,40.1,3,407.4,112.4,2,409.2,112.4,3,384,123.3,5,411,42.3,2,412.8,24.8,5,407.4,53.2,2,409.2,53.2,3,409.2,112.4,2,411,112.4,3,409.2,13.8,2,416.4,70.8,5,407.4,123.3,2,409.2,140.8,3,382.2,64.2,2,387.6,121.1,2,389.4,121.1,3,391.2,147.4,5,416.4,127.7,3,418.2,127.7,3,385.8,147.4,5,382.2,55.4,5,414.6,72.9,5,416.4,72.9,5,409.2,90.5,3,411,90.5,3,412.8,37.9,5,414.6,37.9,2,416.4,48.9,3,416.4,145.2,3,418.2,145.2,2,398.4,9.4,3,384,138.7,3,384,66.4,2,411,140.8,3,412.8,158.4,3,414.6,158.4,2,414.6,59.8,3,407.4,121.1,3,384,86.1,2,385.8,86.1,2,385.8,66.4,5,387.6,66.4,3,387.6,13.8,2,357,105.6,4,357,128.7,5,358.8,128.7,5,348,34.4,4,349.8,34.4,4,348,61.6,4,348,70,4,349.8,70,4,357,36.5,4,355.2,107.7,5,357,107.7,4,357,15.5,4,328.2,13.4,4,330,13.4,5,355.2,61.6,5,357,61.6,5,348,126.6,5,351.6,116.1,5,355.2,32.3,4,357,32.3,5,355.2,9.2,4,355.2,13.4,5,351.6,80.5,5,348,26,4,346.2,88.8,4,346.2,126.6,5,348,126.6,4,353.4,158,5,355.2,158,5,357,76.3,4,358.8,76.3,5,351.6,147.5,5,357,13.4,5,355.2,178.9,4,351.6,101.4,5,353.4,149.6,5,446,142.2,3,452,43.6,2,442,120.8,3,444,120.8,2,442,52.2,3,450,90.8,2,452,90.8,2,448,95,3,450,95,2,452,37.2,3,442,125,3,462,62.9,2,464,62.9,3,444,5,3,446,5,3,436,47.9,3,438,47.9,3,460,129.3,3,462,129.3,3,452,52.2,3,454,52.2,2,454,80,3,448,54.3,3,448,67.2,2,450,67.2,3,452,41.5,3,442,15.8,2,450,24.3,2,460,137.9,2,462,137.9,3,438,107.9,3,440,107.9,3,464,62.9,3,444,110,3,446,110,3,458,105.8,2,454,122.9,3,454,47.9,2,460,26.5,2,462,26.5,3,436,56.5,3,442,142.2,2,464,69.3,3,440,67.2,3,456,142.2,3,442,86.5,2,444,86.5,3,450,69.3,3,460,107.9,3,440,99.3,2,436,80,3,466,20,3,452,77.9,3,438,60.8,2,460,7.2,2,462,7.2,2,446,114.3,2,448,114.3,2,466,35,3,468,35,2,458,127.2,3,438,43.6,2,446,13.6,3,452,105.8,2,448,20,2,450,20,3,462,60.8,2,446,71.5,3,462,11.5,2,464,11.5,2,436,84.3,2,438,84.3,2,454,58.6,3,446,75.8,3,450,140,2,456,92.9,3,458,92.9,2,454,77.9,3,456,77.9,2,456,7.2,3,442,80,2,444,80,3,460,110,3,462,110,2,282,27.9,2,312,35.5,2,314,35.5,2,294,54.6,3,292,100.3,2,294,100.3,3,314,67.9,2,304,102.2,2,288,29.8,2,306,56.5,2,308,56.5,2,290,96.5,2,290,85,3,288,64.1,2,290,64.1,2,294,102.2,2,284,85,3,304,73.6,2,306,73.6,2,308,27.9,2,310,27.9,2,308,60.3,3,286,100.3,3,288,100.3,3,292,104.1,2,288,86.9,3,312,75.5,3,280,29.8,3,282,29.8,3,302,54.6,3,304,54.6,2,288,35.5,3,296,106,3,282,41.2,2,284,41.2,3,306,86.9,3,306,69.8,2,286,107.9,2,296,100.3,2,292,27.9,2,294,27.9,3,300,107.9,3,294,104.1,3,298,39.3,2,314,71.7,3],SZK={2:[1.2,.55,'255,214,150'],3:[1.2,.55,'255,226,180'],4:[1.2,.55,'235,242,255'],5:[1.2,.55,'255,238,205']},SZB=[[399.9,285.3],[451.8,186.8],[286.8,182.9],[309.0,182.9]];
// Shanghai's office windows (x, top in landing units, then kind: tower*2+colour) and red beacon tips, measured on the baked models
const SHW=[846.4,125.2,3,848,68.1,3,849.6,68.1,2,849.6,64.3,2,844.8,81.4,3,844.8,77.6,2,848,123.3,2,835.2,62.4,2,836.8,62.4,2,835.2,81.4,2,852.8,102.4,2,854.4,102.4,3,849.6,155.7,2,838.4,89,2,849.6,125.2,2,848,108.1,2,846.4,108.1,2,848,104.3,2,843.2,113.8,3,844.8,113.8,2,832,87.1,3,833.6,87.1,2,857.6,83.3,2,856,104.3,3,838.4,75.7,3,840,75.7,3,854.4,92.9,2,836.8,96.7,2,838.4,96.7,2,851.2,60.5,3,852.8,60.5,3,841.6,96.7,2,843.2,96.7,2,848,110,3,849.6,110,2,835.2,115.7,2,835.2,91,3,857.6,102.4,3,848,89,3,841.6,104.3,2,843.2,104.3,2,856,125.2,3,857.6,125.2,3,843.2,77.6,2,849.6,102.4,3,833.6,111.9,3,835.2,111.9,2,851.2,108.1,2,840,102.4,2,843.2,119.5,3,856,108.1,2,848,85.2,3,838.4,83.3,3,840,83.3,3,849.6,81.4,3,851.2,81.4,2,838.4,123.3,3,846.4,77.6,3,848,77.6,2,846.4,70,3,848,70,3,857.6,87.1,2,854.4,102.4,2,856,102.4,3,846.4,91,3,848,91,2,838.4,100.5,2,851.2,83.3,3,852.8,83.3,2,836.8,92.9,3,838.4,92.9,2,838.4,70,3,836.8,75.7,3,832,117.6,3,833.6,117.6,3,836.8,83.3,2,838.4,83.3,3,836.8,60.5,3,854.4,75.7,2,838.4,113.8,3,841.6,89,3,844.8,73.8,2,832,125.2,2,836.8,119.5,3,849.6,89,2,856,117.6,3,844.8,83.3,2,846.4,83.3,3,841.6,83.3,3,843.2,83.3,3,836.8,79.5,3,838.4,79.5,2,841.6,91,3,832,62.4,3,833.6,62.4,2,852.8,100.5,2,854.4,100.5,3,849.6,119.5,2,894.2,63,4,896.4,63,5,867.8,71,4,885.4,123,5,865.6,119,5,867.8,119,5,865.6,199,4,874.4,11,4,894.2,95,5,872.2,147,5,889.8,55,4,892,55,5,885.4,143,5,887.6,143,5,870,75,4,872.2,75,4,872.2,35,5,874.4,35,4,885.4,43,5,874.4,87,5,876.6,87,5,892,83,4,872.2,143,4,874.4,143,5,870,123,5,894.2,111,4,896.4,111,4,878.8,7,4,881,7,4,870,15,5,872.2,15,5,870,63,4,872.2,63,5,874.4,115,4,876.6,115,5,889.8,67,4,892,67,4,889.8,171,4,889.8,127,4,892,19,5,894.2,19,5,894.2,15,4,896.4,15,5,881,67,5,876.6,67,5,878.8,67,4,874.4,127,4,876.6,127,4,885.4,79,5,887.6,79,4,889.8,51,4,872.2,39,4,874.4,39,4,883.2,91,4,885.4,91,5,889.8,79,4,894.2,155,4,896.4,155,4,885.4,15,5,870,115,4,872.2,115,5,878.8,59,5,881,59,5,867.8,27,4,870,27,4,872.2,135,5,874.4,135,4,870,139,4,872.2,139,5,865.6,63,4,867.8,63,5,889.8,179,5,892,179,4,889.8,135,4,889.8,27,4,892,27,4,870,47,4,881,43,5,883.2,43,5,872.2,83,5,874.4,67,5,892,111,5,883.2,39,4,874.4,83,5,887.6,123,4,883.2,99,5,865.6,79,5,867.8,183,4,874.4,59,4,876.6,59,4,874.4,55,4,876.6,55,4,885.4,23,5,870,167,4,872.2,167,4,894.2,203,4,867.8,35,4,870,35,5,878.8,71,4,881,71,4,885.4,107,5,887.6,107,4,867.8,167,4,870,167,4,867.8,179,4,894.2,187,5,881,19,4,883.2,19,4,865.6,23,5,867.8,23,5,878.8,115,5,881,115,5,876.6,59,5,878.8,59,5,876.6,87,5,874.4,95,5,863.4,199,4,889.8,163,4,892,163,4,887.6,111,5,863.4,87,4,885.4,135,4,878.8,23,4,885.4,19,5,887.6,19,4,892,23,4,894.2,23,4,892,75,4,894.2,75,4,894.2,75,5,863.4,43,4,878.8,27,5,881,83,5,863.4,203,4,865.6,203,4,881,23,4,887.6,147,4,881,11,4,887.6,99,4,889.8,115,5,892,115,5,878.8,103,4,881,103,4,892,127,5,894.2,127,5,892,35,5,870,155,4,872.2,155,4,867.8,83,5,870,83,4,894.2,31,5,874.4,7,4,863.4,99,5,872.2,99,5,874.4,99,5,889.8,147,5,889.8,19,4,892,19,4,881,111,4,883.2,111,4,883.2,51,4,874.4,75,5,883.2,83,5,885.4,83,5,887.6,119,4,889.8,119,4,960,46.9,6,962,46.9,7,930,21.8,6,934,126.6,7,936,126.6,6,968,30.2,6,960,130.8,6,934,13.4,7,936,40.7,6,938,40.7,7,948,208.3,6,942,26,6,952,214.6,7,954,248.1,7,946,55.3,6,948,55.3,7,946,19.7,7,948,19.7,7,960,82.6,7,928,216.7,7,950,206.2,6,962,105.6,7,964,105.6,6,952,222.9,6,936,72.1,7,938,72.1,7,964,84.7,7,940,202,6,942,202,7,946,185.2,7,950,258.6,7,952,258.6,6,928,111.9,6,956,36.5,7,948,26,7,950,26,7,948,21.8,6,922,137,7,934,254.4,7,928,76.3,6,942,220.8,7,944,220.8,6,956,162.2,6,958,162.2,7,966,57.4,6,952,130.8,7],SHK={2:[.8,.95,'255,214,150'],3:[.8,.95,'255,226,180'],4:[1.5,.55,'235,242,255'],5:[1.5,.55,'255,238,205'],6:[1.3,.55,'220,240,255'],7:[1.3,.55,'235,245,235']},SHB=[[791.9,222.9],[845.0,199.1],[865.0,234.9],[894.8,234.9]];
function makeSky(cv,opt){
  const ctx=cv.getContext('2d');let W=0,H=0,dpr=1,raf=0,t0=0,base=null,wins=[],stars=[];
  // 1 unit is about 2.1 m: every tower keeps its real height relative to the others
  const CL=[{id:'hk',n:'HONG KONG',a:20,b:232,lm:'ICC · The Center · Bank of China · IFC'},{id:'sz',n:'SHENZHEN',a:278,b:476,lm:'Shun Hing Square · KK100 · Ping An · China Resources'},
            {id:'gz',n:'CANTON',a:520,b:722,lm:'Canton Tower'},{id:'sh',n:'SHANGHAI',a:762,b:988,lm:'Perle de l’Orient · Shanghai Tower'}];
  const SIL='#0a1029';
  let S=1,V=1,WW=0,GY=0,OX=0,seed=11,SG=false,tops=[],beacons=[],streaks=[],boats=[];const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const P=(x,h)=>[x*S,GY-h*V];
  const path=(c,pts)=>{c.beginPath();pts.forEach(([x,h],i)=>{const[a,b]=P(x,h);i?c.lineTo(a,b):c.moveTo(a,b);});c.closePath();};
  const fill=(c,pts,col)=>{path(c,pts);c.fillStyle=col;c.fill();};
  function grid(c,pts,col,p,dx=3,dy=4.2,w=1.5,h=1.8){ // lit windows inside a building outline
    c.save();path(c,pts);c.clip();const xs=pts.map(q=>q[0]),hs=pts.map(q=>q[1]);
    for(let y=4;y<Math.max(...hs)-2;y+=dy)for(let x=Math.min(...xs)+1;x<Math.max(...xs)-1;x+=dx)if(rnd()<p){c.fillStyle=`rgba(${col},${(.45+rnd()*.5).toFixed(2)})`;c.fillRect(x*S,GY-y*V,w*S,h*V);}
    c.restore();}
  // the landmarks
  const CTF=[[654,0],[674,0],[674,224],[672,236],[668,239],[668,248],[666,252],[662,252],[660,248],[660,239],[656,236],[654,224]];
  const GIFC=[[692,0],[708,0],[708,196],[700,210],[692,196]];
  // Jin Mao: 16 tiers, each one-eighth shorter than the one below, a small eave at each setback, then the crown and spire (421 m)
  const JMT=[];{let h=0,hh=25;for(let i=0;i<16;i++){JMT.push([h,h+hh,11.5-i*.4]);h+=hh;hh*=7/8;}}
  const JM=(()=>{const L=[];JMT.forEach(([a,b,w])=>L.push([865-w,a],[865-w,b-1.1],[865-w-.7,b]));
    const top=JMT[15][1];L.push([865-5.2,top],[865-5.2,top+3],[865-4,top+3.6],[865-4,top+7],[865-2.8,top+7.6],[865-2.8,top+11],[865-1.5,top+11.6],[865-1,top+16],[865-.3,top+18],[865-.12,200]);
    return[...L,...L.map(([x,y])=>[1730-x,y]).reverse()];})();
  // SWFC seen from the Bund: a broad face that narrows gently, the trapezoid opening (wider at the top) under a thin top beam
  const swl=h=>880+4.5*(h/234)**1.6,swr=h=>908-4.5*(h/234)**1.6;
  const SWFC=(()=>{const L=[],R=[];for(let h=0;h<=234;h+=9)L.push([swl(Math.min(h,234)),Math.min(h,234)]);L.push([swl(234),234]);for(let i=L.length-1;i>=0;i--)R.push([1788-L[i][0],L[i][1]]);return[...L,...R];})();
  const HOLE=[[887.6,228],[900.4,228],[897.6,206],[890.4,206]];
  const SZMID=[[280,291,88],[349,361,126],[364,377,98],[381,388,70],[413,425,116],[427,436,82],[462,474,104]];
  // where the landmarks stand: nothing low is drawn in front of these, and no window of a building behind shows through them
  const LMX=[[24,78],[83,113],[123,170],[182,217],[280,316],[320,357],[380,420],[434,470],[582,618],[652,676],[690,710],[762,826],[831,860],[860,901],[904,980]];
  const inLM=(a,b)=>LMX.some(([l,r])=>a<r+1&&b>l-1);
  const SHT=(()=>{const xl=h=>925+7*(h/300)**1.4,xr=h=>958-10*(h/300)**1.15;const L=[],R=[];for(let h=0;h<=292;h+=4)L.push([xl(h),h]);for(let h=300;h>=0;h-=4)R.push([xr(h),h]);return[...L,[xl(292)+2,295],...R];})();
  const sxl=h=>925+7*(h/300)**1.4,sxr=h=>958-10*(h/300)**1.15;
  const ct=h=>h<140?5+11*((140-h)/140)**2:5+4.5*((h-140)/76)**2;  // Canton Tower body to 216, mast to 285
  function size(){
    const r=cv.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
    GY=Math.round(H*opt.ground);SG=!!opt.single&&W<900;const top=opt.top?opt.top():0,K=1.1,S0=SG?W*.84/226:W>=900?W/1000:W*.8/215;
    V=Math.max(.05,Math.min(S0*K,(GY-top-(W>=900?26:34))/300));S=Math.min(S0,V/K);WW=1000*S;build();}
  function build(){
    seed=11;base=document.createElement('canvas');base.width=Math.round(WW*dpr);base.height=Math.round(H*dpr);const c=base.getContext('2d');c.scale(dpr,dpr);
    tops=[];beacons=[];streaks=[];boats=[];
    // far away: a hazy row of towers behind each mainland city gives the scene depth
    CL.forEach(cl=>{if(cl.id==='hk')return;for(let x=cl.a-4;x<cl.b+4;){const w=5+rnd()*9,m=Math.min(1,Math.max(0,(x-cl.a)/(cl.b-cl.a))),h=26+rnd()*80*(.35+.65*Math.sin(Math.PI*m));
      {const hg=c.createLinearGradient(0,GY-h*V,0,GY);hg.addColorStop(0,'#1a2252');hg.addColorStop(1,'#121a44');fill(c,[[x,0],[x+w,0],[x+w,h],[x,h]],hg);}for(let y=6;y<h-3;y+=6)if(rnd()<.18){c.fillStyle='rgba(255,215,160,.22)';c.fillRect((x+1+rnd()*(w-2))*S,GY-y*V,Math.max(.7,.8*S),Math.max(.7,.9*V));}
      x+=w+1+rnd()*3;}});
    c.beginPath();c.moveTo(...P(20,0));for(let x=20;x<=234;x+=4)c.lineTo(...P(x,26+80*Math.exp(-(((x-112)/56)**2))));c.lineTo(...P(234,0));c.fillStyle='#0a1233';c.fill();   // Victoria Peak
    wins=[];
    const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16);return`rgb(${Math.min(255,((n>>16)&255)*f)|0},${Math.min(255,((n>>8)&255)*f)|0},${Math.min(255,(n&255)*f)|0})`;};
    const row=(cl,hmin,hmax,col,gap,prob,front)=>{for(let x=cl.a;x<cl.b-6;){const w=8+rnd()*10,h=hmin+rnd()*(hmax-hmin);
      if(front&&inLM(x,x+w)){x+=2;continue;}
      // facades catch a little light on one side
      const g=c.createLinearGradient(x*S,0,(x+w)*S,0);g.addColorStop(0,shade(col,1.5));g.addColorStop(.3,col);g.addColorStop(1,shade(col,.75));fill(c,[[x,0],[x+w,0],[x+w,h],[x,h]],g);
      // roofs: a setback, an antenna with its red light, or a lit crown
      const r=rnd(),hid=inLM(x,x+w)&&!front;
      if(h>38&&r<.22)fill(c,[[x+w*.22,h],[x+w*.78,h],[x+w*.78,h+4.5],[x+w*.22,h+4.5]],col);
      else if(h>48&&r<.36&&!hid){fill(c,[[x+w*.5-.35,h],[x+w*.5+.35,h],[x+w*.5+.15,h+11],[x+w*.5-.15,h+11]],col);beacons.push([x+w*.5,h+11]);}
      else if(h>42&&r<.48&&!hid)tops.push({x:x+.6,w:w-1.2,h,c:rnd()<.5?'255,225,170':'200,225,255',cl:cl.id});
      // offices are lit floor by floor, homes window by window
      if(rnd()<.42&&!inLM(x-1,x+w+1)){for(let y=5;y<h-4;y+=4.4)if(rnd()<prob*1.2)wins.push({x:x+1.3,h:y,w:w-2.6,s:1,on:rnd()<.8,c:rnd()<.6?'255,238,205':'215,230,255',cl:cl.id});}
      else for(let y=7;y<h-5;y+=7)for(let wx=x+2.5;wx<x+w-2;wx+=3.6)if(rnd()<prob&&!inLM(wx,wx+1.4))wins.push({x:wx,h:y,on:rnd()<.6,c:rnd()<.8?'255,214,150':'205,225,255',cl:cl.id});
      x+=w+gap+rnd()*gap;}};
    const HMAX={hk:100,sz:84,gz:80,sh:72};
    CL.forEach(cl=>row(cl,22,HMAX[cl.id],'#0b1331',5,.28));
    SZMID.forEach(([a,b,h])=>{const pts=[[a,0],[b,0],[b,h],[a,h]];fill(c,pts,'#0b1433');grid(c,pts,rnd()<.5?'255,220,165':'210,228,255',.38);});
    // towers with their own window lights
    [[CTF,'255,220,160',.45],[GIFC,'220,235,255',.35]]
      .forEach(([pts,col,p])=>{fill(c,pts,SIL);grid(c,pts,col,p);});
    // Canton Tower
    c.beginPath();for(let h=0;h<=216;h+=3)c.lineTo(...P(600-ct(h),h));for(let h=216;h>=0;h-=3)c.lineTo(...P(600+ct(h),h));c.fillStyle=SIL;c.fill();
    fill(c,[[599.2,216],[600.8,216],[600.3,285],[599.7,285]],SIL);
    // Shenzhen: the four landmarks are real 3D models, lit and baked in these units
    if(SZ3D.complete&&SZ3D.naturalWidth){c.drawImage(SZ3D,276*S,GY-290*V,202*S,290*V);
      for(let i=0;i<SZW.length;i+=3){const[w,hh,col]=SZK[SZW[i+2]];wins.push({x:SZW[i],h:SZW[i+1],w,hh,c:col,a:.8,on:rnd()<.55,cl:'sz'});}}
    // Hong Kong: the four landmarks are real 3D models too, lit and baked in these units
    if(HK3D.complete&&HK3D.naturalWidth){c.drawImage(HK3D,20*S,GY-240*V,214*S,240*V);
      for(let i=0;i<HKW.length;i+=3){const[w,hh,col]=HKK[HKW[i+2]];wins.push({x:HKW[i],h:HKW[i+1],w,hh,c:col,a:.8,on:rnd()<.55,cl:'hk'});}}
    // Shanghai: the four landmarks are real 3D models, lit at night and baked into one picture in these same units
    if(SH3D.complete&&SH3D.naturalWidth){c.drawImage(SH3D,760*S,GY-312*V,230*S,312*V);
      for(let i=0;i<SHW.length;i+=3){const[w,hh,col]=SHK[SHW[i+2]];wins.push({x:SHW[i],h:SHW[i+1],w,hh,c:col,a:.8,on:rnd()<.55,cl:'sh'});}}
    // masts and spires
    CL.forEach(cl=>row(cl,8,34,'#0d1536',2,.36,true));
    // the waterfront: a dark embankment with a string of street lamps
    CL.forEach(cl=>{c.fillStyle='#060a1d';c.fillRect((cl.a-4)*S,GY-2.4*V,(cl.b-cl.a+8)*S,2.4*V+1);
      for(let x=cl.a-2;x<cl.b+2;x+=2.3){c.fillStyle=`rgba(255,${200+rnd()*40|0},140,${(.4+rnd()*.45).toFixed(2)})`;c.fillRect(x*S,GY-2.9*V,Math.max(.9,.6*S),Math.max(.9,.6*V));}});
    // light streaks on the water under the brightest towers, and under some windows
    [[42,'240,150,230',.45,2],[62,'220,170,255',.4,1.8],[98,'90,230,200',.42,1.6],[140,'170,120,255',.5,1.8],[152,'190,110,255',.42,1.6],[200,'255,200,110',.45,1.8],[298,'90,120,255',.42,1.8],[344,'255,60,50',.45,1.8],[400,'255,150,80',.5,2],[452,'255,236,205',.38,1.5],
     [600,'hue',.55,2.2],[664,'255,225,170',.4,1.6],[700,'220,235,255',.3,1.3],[793,'255,120,190',.6,2.4],[845,'255,200,110',.45,1.8],[880,'150,205,255',.42,1.8],[942,'130,220,255',.4,2.4]]
      .forEach(([x,col,a,w])=>streaks.push({x,c:col,a,w,l:.55+rnd()*.3,p:rnd()*6,cl:CL.find(q=>x>=q.a&&x<=q.b).id}));
    CL.forEach(cl=>{for(let i=0;i<16;i++)streaks.push({x:cl.a+4+rnd()*(cl.b-cl.a-8),c:rnd()<.75?'255,205,140':'200,220,255',a:.14+rnd()*.16,w:.9,l:.25+rnd()*.4,p:rnd()*6,cl:cl.id});});
    // a few boats crossing the harbour
    CL.forEach(cl=>{const n=cl.id==='hk'?3:2;for(let i=0;i<n;i++)boats.push({cl:cl.id,x0:rnd()*240,v:(rnd()<.5?-1:1)*(1.3+rnd()*1.8),y:3.5+i*2.8+rnd(),len:8+rnd()*8,n:3+(rnd()*4|0),cabin:rnd()<.6,c:rnd()<.5?'255,230,170':'220,235,255'});});
    stars=Array.from({length:130},()=>({x:rnd()*Math.max(WW,W),y:rnd()*GY*.8,r:rnd()*1.1+.2,p:rnd()*6}));
  }
  const fr=document.createElement('canvas'),fc=fr.getContext('2d'),fr2=document.createElement('canvas'),fc2=fr2.getContext('2d');
  function camera(t){if(W>=900)return Math.min(0,(WW-W)/2);const cs=CL.map(cl=>(cl.a+cl.b)/2*S-W/2),cap=v=>Math.max(0,Math.min(WW-W,v));
    if(api.now)return cap(cs[CL.findIndex(c=>c.id===api.now)]);
    const seg=t/5,i=Math.floor(seg)%4,j=(i+1)%4,f=seg%1,e=f<.7?0:(1-Math.cos((f-.7)/.3*Math.PI))/2;return cap(cs[i]+(cs[j]-cs[i])*e);}
  // on a phone: one whole city at a time, centred; after 8 s the next one fades in
  function view(t){
    if(!SG)return{a:camera(t),ka:null,e:0};
    const cx=k=>(CL[k].a+CL[k].b)/2*S-W/2;
    if(api.now){const k=CL.findIndex(c=>c.id===api.now);return{a:cx(k),ka:k,e:0};}
    const P=8,F=1.2,i=Math.floor(t/P)%4,j=(i+1)%4,r=t%P,f=r<P-F?0:(r-(P-F))/F;
    return{a:cx(i),ka:i,b:cx(j),kb:j,e:f*f*(3-2*f)};}
  function scene(c,OX,k,t){
    c.setTransform(dpr,0,0,dpr,0,0);
    // one continuous sky from the top of the page down to the horizon
    const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,'#03071a');g.addColorStop(.45,'#070e2c');g.addColorStop(.8,'#121d50');g.addColorStop(1,'#34295b');c.fillStyle=g;c.fillRect(0,0,W,GY+1);
    const so=SG?0:OX*.3;
    for(const s of stars){c.fillStyle=`rgba(255,255,255,${.28+.28*Math.sin(t*1.2+s.p)})`;c.fillRect(s.x-so,s.y,s.r,s.r);}
    // the glow of the city on the low sky
    const hz=c.createLinearGradient(0,GY-130*V,0,GY);hz.addColorStop(0,'rgba(255,140,100,0)');hz.addColorStop(1,'rgba(255,140,100,.1)');c.fillStyle=hz;c.fillRect(0,GY-130*V,W,130*V+1);
    c.save();c.translate(-OX,0);
    if(k!=null){c.beginPath();c.rect((CL[k].a-10)*S,0,(CL[k].b-CL[k].a+20)*S,H);c.clip();}
    CL.forEach(cl=>{const x=(cl.a+cl.b)/2*S,gl=c.createRadialGradient(x,GY,0,x,GY,(cl.b-cl.a)*S*.75),on=api.now===cl.id;gl.addColorStop(0,`rgba(255,150,90,${on?.28:.13})`);gl.addColorStop(1,'rgba(255,150,90,0)');c.fillStyle=gl;c.fillRect(cl.a*S-90,0,(cl.b-cl.a)*S+180,GY);});
    c.drawImage(base,0,0,WW,H);
    const lit=Math.min(1,t/2.5);
    for(let i=0;i<wins.length;i++){const w=wins[i];if(Math.random()<.0005)w.on=!w.on;if(!w.on||i/wins.length>lit)continue;
      c.fillStyle=`rgba(${w.c},${(w.a||.62*(w.s?.75:1))*(api.now&&w.cl!==api.now?.45:1)})`;c.fillRect(w.x*S,GY-w.h*V,(w.w||1.4)*S,(w.hh||(w.s?1.25:1.7))*V);}
    const line=(pts,col,wd)=>{c.beginPath();pts.forEach(([x,h],i)=>{const[a,b]=P(x,h);i?c.lineTo(a,b):c.moveTo(a,b);});c.strokeStyle=col;c.lineWidth=wd;c.stroke();};
    const glow=(x,h,r,col)=>{const[a,b]=P(x,h),gg=c.createRadialGradient(a,b,0,a,b,r);gg.addColorStop(0,col);gg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gg;c.beginPath();c.arc(a,b,r,0,7);c.fill();};
    const bw=Math.max(.9,S*.85),dim=id=>api.now&&api.now!==id?.35:1;
    for(const tp of tops){c.globalAlpha=dim(tp.cl)*(.55+.25*Math.sin(t*.8+tp.x));c.fillStyle=`rgb(${tp.c})`;c.fillRect(tp.x*S,GY-tp.h*V-1,tp.w*S,Math.max(1,1.1*V));}c.globalAlpha=1;
    // HONG KONG — a soft halo around the ICC's crown, The Center's spire and the IFC's gold crown
    c.globalAlpha=dim('hk');
    glow(51,226,13*S,'rgba(90,160,255,.22)');glow(98,158,9*S,'rgba(80,230,220,.20)');glow(200,188,12*S,'rgba(255,190,90,'+(.20+.06*Math.sin(t*.8)).toFixed(3)+')');
    glow(51,150,22*S,'rgba(240,140,220,.10)');
    // SHENZHEN — a soft halo around Ping An's crown, KK100's red face and Shun Hing's white tops
    c.globalAlpha=dim('sz');
    glow(400,238,18*S,'rgba(255,120,70,'+(.14+.05*Math.sin(t*.7)).toFixed(3)+')');glow(400,272,11*S,'rgba(90,150,255,.18)');
    glow(345,150,20*S,'rgba(255,50,50,.10)');glow(298,148,13*S,'rgba(170,200,255,.16)');glow(452,176,8*S,'rgba(255,240,215,.14)');
    // CANTON — the tower's LED lattice slowly changes colour; CTF crown; IFC diagrid
    c.globalAlpha=dim('gz');const hue=(t*20)%360;c.strokeStyle=`hsla(${hue},85%,62%,.78)`;c.lineWidth=bw;
    for(let q=0;q<9;q++){const ph=(q/9+t*.035)%1;c.beginPath();for(let h=0;h<=216;h+=5){const x=600+ct(h)*Math.sin(ph*6.283+h/36);h?c.lineTo(...P(x,h)):c.moveTo(...P(x,h));}c.stroke();}
    for(let h=20;h<216;h+=28){const[a,b]=P(600,h);c.beginPath();c.ellipse(a,b,ct(h)*S,1.4*V,0,0,Math.PI);c.strokeStyle=`hsla(${(hue+60)%360},85%,70%,.55)`;c.stroke();}
    line([[600,214],[600,285]],'rgba(235,240,255,.55)',bw*.9);
    line([[660,248],[668,248]],'rgba(255,235,200,.9)',bw*1.4);
    for(let h=0;h<190;h+=24)line([[692,h],[708,h+12],[692,h+24]],'rgba(225,235,255,.45)',bw*.8);
    // SHANGHAI — a soft halo around the Oriental Pearl's spheres and the tops of the towers
    c.globalAlpha=dim('sh');
    glow(793,42,26*S,'rgba(255,80,170,'+(.22+.08*Math.sin(t*.9)).toFixed(3)+')');glow(793,127,22*S,'rgba(190,110,255,'+(.2+.08*Math.sin(t*.9+1)).toFixed(3)+')');
    glow(880,228,16*S,'rgba(120,180,255,.20)');glow(942,288,16*S,'rgba(130,190,255,.20)');glow(845,172,11*S,'rgba(255,200,110,.22)');
    // Shanghai's and Hong Kong's beacons: small, each blinking on its own rhythm
    c.fillStyle='#ff3b30';[...SHB,...HKB,...SZB].forEach(([x,h],i)=>{if(Math.sin(t*(1.7+.37*i)+i*2.1)>.45){c.beginPath();c.arc(...P(x,h),.95*Math.max(1,S),0,7);c.fill();glow(x,h,4*Math.max(1,S),'rgba(255,60,48,.35)');c.fillStyle='#ff3b30';}});
    c.globalAlpha=1;
    if(Math.sin(t*2)>.2){c.fillStyle='#ff3b30';for(const[x,h]of[[600,285],...beacons]){c.beginPath();c.arc(...P(x,h),1.7*Math.max(1,S),0,7);c.fill();}}
    // a light mist over the feet of the towers
    const mist=c.createLinearGradient(0,GY-46*V,0,GY);mist.addColorStop(0,'rgba(80,66,130,0)');mist.addColorStop(1,'rgba(80,66,130,.18)');c.fillStyle=mist;c.fillRect(OX-20,GY-46*V,W+40,46*V);
    c.restore();
  }
  function water(OX,k,al,t){
    ctx.save();ctx.setTransform(dpr,0,0,dpr,-OX*dpr,0);ctx.globalAlpha=al;
    if(k!=null){ctx.beginPath();ctx.rect((CL[k].a-10)*S,GY,(CL[k].b-CL[k].a+20)*S,H-GY);ctx.clip();}
    const hue=(t*20)%360,L=H-GY;
    for(const s of streaks){if(k!=null&&s.cl!==CL[k].id)continue;const dm=api.now&&api.now!==s.cl?.35:1,col=s.c==='hue'?`hsla(${hue},85%,62%,`:`rgba(${s.c},`,len=L*s.l,wd=Math.max(1,s.w*S);
      for(let y=2;y<len;y+=2.6){const a=s.a*dm*(1-y/len)*(.55+.45*Math.sin(t*2.2+y*.35+s.p));if(a<.02)continue;
        ctx.fillStyle=col+a.toFixed(3)+')';ctx.fillRect(s.x*S+Math.sin(t*1.6+y*.12+s.p)*(1+y*.03)-wd/2,GY+y,wd*(.7+.6*Math.abs(Math.sin(y*.3+s.p))),1.3);}}
    for(const b of boats){if(k!=null&&b.cl!==CL[k].id)continue;const cl=CL.find(q=>q.id===b.cl),span=cl.b-cl.a+30,x=cl.a-15+(((b.x0+b.v*t)%span)+span)%span,y=GY+b.y,bx=x*S,len=b.len*Math.max(S,.8);
      ctx.globalAlpha=al*(api.now&&api.now!==b.cl?.4:1);ctx.fillStyle='#050816';ctx.beginPath();ctx.moveTo(bx-len/2,y);ctx.lineTo(bx+len/2,y);ctx.lineTo(bx+len/2-2,y+2.2);ctx.lineTo(bx-len/2+2,y+2.2);ctx.closePath();ctx.fill();
      if(b.cabin)ctx.fillRect(bx-len*.28,y-2.3,len*.56,2.4);
      ctx.fillStyle=`rgba(${b.c},.95)`;for(let i=0;i<b.n;i++)ctx.fillRect(bx-len*.32+i*(len*.64/Math.max(1,b.n-1)),y-1.5,1,1);
      ctx.fillStyle=`rgba(${b.c},.3)`;ctx.fillRect(bx-.5,y+2.6,1,3+2*Math.sin(t*3+b.x0));}
    ctx.restore();
  }
  function labels(OX,k,al){
    if(!opt.labels)return;ctx.save();ctx.setTransform(dpr,0,0,dpr,-OX*dpr,0);ctx.textAlign='center';const cs=CL.map(cl=>(cl.a+cl.b)/2*S);
    CL.forEach((cl,i)=>{if(k!=null&&i!==k)return;const on=api.now===cl.id,y=opt.labels==='short'?GY+20:Math.min(GY+(H-GY)*.42,GY+34);ctx.globalAlpha=al*(api.now&&!on?.45:1);
      ctx.fillStyle=on?'#ffde00':'#e6ebf8';ctx.font='600 13px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';ctx.fillText(opt.names?opt.names[i]:cl.n,cs[i],y);
      if((opt.labels!=='short'&&(W>=900||k!=null))||on){ctx.fillStyle='rgba(200,210,235,.65)';ctx.font='400 12px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif';ctx.fillText(on?(opt.here||''):cl.lm,cs[i],y+(opt.labels==='short'?16:19));}});
    ctx.restore();
  }
  function draw(ts){
    if(!t0)t0=opt.still&&opt.still()?ts-20000:ts;const t=(ts-t0)/1000,v=view(t);OX=v.a;
    for(const f of[fr,fr2])if(f.width!==cv.width||f.height!==cv.height){f.width=cv.width;f.height=cv.height;}
    scene(fc,v.a,v.ka,t);
    if(v.e>0){scene(fc2,v.b,v.kb,t);fc.setTransform(1,0,0,1,0,0);fc.globalAlpha=v.e;fc.drawImage(fr2,0,0);fc.globalAlpha=1;}
    // water with the city reflected
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(fr,0,0);
    const wg=ctx.createLinearGradient(0,GY*dpr,0,H*dpr);wg.addColorStop(0,'#0b1438');wg.addColorStop(1,'#03061a');ctx.fillStyle=wg;ctx.fillRect(0,GY*dpr,W*dpr,(H-GY)*dpr);
    ctx.globalAlpha=.36;const band=2*dpr;
    for(let y=GY*dpr;y<H*dpr;y+=band){const d=y-GY*dpr,sy=GY*dpr-d*1.2;if(sy<0)break;ctx.drawImage(fr,0,sy,W*dpr,band,Math.sin(d*.045+t*1.6)*(1+d*.02),y,W*dpr,band);}
    ctx.globalAlpha=1;
    water(v.a,v.ka,1-v.e,t);if(v.e>0)water(v.b,v.kb,v.e,t);
    if(opt.route!==false){ctx.setTransform(dpr,0,0,dpr,-OX*dpr,0);const ry=GY+8,cs=CL.map(cl=>(cl.a+cl.b)/2*S);ctx.setLineDash([2,6]);ctx.strokeStyle='rgba(255,222,0,.45)';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(cs[0],ry);ctx.lineTo(cs[3],ry);ctx.stroke();ctx.setLineDash([]);
      let px;if(api.now)px=cs[CL.findIndex(c=>c.id===api.now)];else{const f=(t/14)%1;px=cs[0]+(cs[3]-cs[0])*(f<.85?f/.85:1);}
      const pg=ctx.createRadialGradient(px,ry,0,px,ry,10);pg.addColorStop(0,'rgba(255,230,120,1)');pg.addColorStop(1,'rgba(255,230,120,0)');ctx.fillStyle=pg;ctx.fillRect(px-10,ry-10,20,20);
      cs.forEach(x=>{ctx.fillStyle='#ffde00';ctx.beginPath();ctx.arc(x,ry,2.2,0,7);ctx.fill();});}
    labels(v.a,v.ka,1-v.e);if(v.e>0)labels(v.b,v.kb,v.e);
    raf=opt.still&&opt.still()?0:requestAnimationFrame(draw);
  }
  const api={now:null,on:false,start(){cancelAnimationFrame(raf);api.on=true;t0=0;size();wins.forEach(w=>w.on=Math.random()<.6);raf=requestAnimationFrame(draw);},
    stop(){api.on=false;cancelAnimationFrame(raf);raf=0;},resize(){if(!api.on)return;size();if(!raf)raf=requestAnimationFrame(draw);}};
  SH3D.addEventListener('load',()=>{if(api.on)size();});HK3D.addEventListener('load',()=>{if(api.on)size();});SZ3D.addEventListener('load',()=>{if(api.on)size();});
  return api;
}
/* ---------- the departures board, in the site's language ---------- */
const LEGS=[{d:'2027-05-12',to:'hk',by:'air'},{d:'2027-05-19',to:'sz',by:'rail'},{d:'2027-05-22',to:'gz',by:'rail'},{d:'2027-05-25',to:'sh',by:'rail'},{d:'2027-06-02',to:'ny',by:'air'}];
const B={
  fr:{name:{hk:'HONG KONG',sz:'SHENZHEN',gz:'CANTON',sh:'SHANGHAI',ny:'NEW YORK'},city:{hk:'Hong Kong',sz:'Shenzhen',gz:'Canton',sh:'Shanghai',ny:'New York'},
      mon:['JANV','FÉV','MARS','AVR','MAI','JUIN','JUIL','AOÛT','SEPT','OCT','NOV','DÉC'],by:{air:'AVION',rail:'TRAIN'},byText:{air:'en avion',rail:'en train à grande vitesse'},
      st:['À L’HEURE','EN ROUTE','PARTI'],cols:['Date','Destination','Mode','Statut'],title:'DÉPARTS',both:'DÉPARTS · DEPARTURES',here:'Ulysse est ici',
      next:'Prochaine étape : {b} · {by}',today:'Aujourd’hui : {b} · {by}',done:'Voyage terminé · merci d’avoir suivi Ulysse',dates:'12 mai – 2 juin 2027',
      row:'{city}, {date}, {by} : {st}. Ouvrir la carte de {city}',sky:'Les quatre villes de nuit et leurs tours : Hong Kong, Shenzhen, Canton et Shanghai',stWord:['à l’heure','en route','parti'],
      count:{days:['DÉPART DANS {n} JOURS','DÉPART J-{n}'],tomorrow:['DÉPART DEMAIN'],out:['EMBARQUEMENT'],now:['EN CE MOMENT À {N}','À {N}'],home:['RETOUR À NEW YORK','RETOUR NEW YORK'],back:['BON RETOUR ULYSSE']}},
  en:{name:{hk:'HONG KONG',sz:'SHENZHEN',gz:'GUANGZHOU',sh:'SHANGHAI',ny:'NEW YORK'},city:{hk:'Hong Kong',sz:'Shenzhen',gz:'Guangzhou',sh:'Shanghai',ny:'New York'},
      mon:['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'],by:{air:'FLIGHT',rail:'TRAIN'},byText:{air:'by plane',rail:'by high-speed train'},
      st:['ON TIME','DEPARTING','DEPARTED'],cols:['Date','Destination','Mode','Status'],title:'DEPARTURES',both:'DEPARTURES · DÉPARTS',here:'Ulysse is here',
      next:'Next stop: {b} · {by}',today:'Today: {b} · {by}',done:'Trip over · thanks for following Ulysse',dates:'12 May – 2 June 2027',
      row:'{city}, {date}, {by}: {st}. Open the {city} map',sky:'The four cities at night with their towers: Hong Kong, Shenzhen, Guangzhou and Shanghai',stWord:['on time','departing','departed'],
      count:{days:['DEPARTS IN {n} DAYS','{n} DAYS TO GO'],tomorrow:['DEPARTS TOMORROW'],out:['NOW BOARDING'],now:['NOW IN {N}','IN {N}'],home:['RETURN TO NEW YORK','HOME TODAY'],back:['WELCOME HOME ULYSSE','WELCOME HOME']}}
};
const dnum=s=>{const[y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)/864e5;};
const fill=(t,o)=>t.replace(/\{(\w+)\}/g,(m,k)=>o[k]);
const ABC='ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789';
function makeBoard(root,slugs){
  const q=id=>root.querySelector(id),home=window.TRIP_LANG==='en'?'en':'fr';
  let cell=20,mode='wide',lang=home,timer=0,held=false,state={today:0,phase:'before',n:0,city:null,day:''},still=()=>false;
  const total=()=>mode==='wide'?31:mode==='mid'?25:17;
  function measure(){const cs=getComputedStyle(root);return root.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-12;}
  function layout(cap){
    root.style.maxWidth='';const w=measure();mode=w>=640?'wide':w>=430?'mid':'narrow';
    const cells=total(),gaps=mode==='wide'?3:2,fitW=Math.floor((w-cells*2)/(cells+gaps*.6));
    // phones keep the size that fits the width (the page scrolls a little); wider screens may shrink to fit the height
    cell=Math.max(11,Math.min(fitW,mode==='narrow'?22:Math.max(15,cap||26),26));
    const g=Math.round(cell*.6),cs=getComputedStyle(root),pad=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight);
    root.style.setProperty('--c',cell+'px');root.style.setProperty('--g',g+'px');root.dataset.mode=mode;
    root.style.maxWidth=Math.max(mode==='narrow'?0:540,cells*(cell+2)-2*(gaps+1)+gaps*g+12+pad+2)+'px';
    q('[data-title]').textContent=B[home].title;
    return cell;}
  const grp=(text,width,cls='')=>{const ch=[...text];return`<span class="grp">${Array.from({length:width},(_,i)=>`<span class="f ${cls}" data-t="${(ch[i]||' ').replace('"','&quot;')}"></span>`).join('')}</span>`;};
  const W=n=>`style="width:${n*(cell+2)-2}px"`;
  function legStatus(l){const t=state.today,n=dnum(l.d);return t<n?0:t===n?1:2;}
  function countLines(L){
    const c=B[L].count,s=state,N=s.city?B[L].name[s.city]:'',k=s.phase==='before'?(s.n<=0?'out':s.n===1?'tomorrow':'days'):s.phase==='out'?'out':s.phase==='in'?'now':s.phase==='home'?'home':'back';
    const opts=c[k].map(t=>fill(t,{n:s.n,N})),max=total();
    let t=opts.find(o=>o.length<=max)||opts[opts.length-1];
    if(t.length<=max)return[t];const lines=[''];for(const w of t.split(' ')){const cur=lines[lines.length-1];if(!cur)lines[lines.length-1]=w;else if((cur+' '+w).length<=max)lines[lines.length-1]=cur+' '+w;else lines.push(w);}return lines;}
  function render(anim){
    const L=lang,T=B[L],H=B[home];
    const widths=mode==='wide'?[7,9,6,9]:mode==='mid'?[7,9,9]:[7,9,1];
    q('[data-cols]').innerHTML=T.cols.filter((x,i)=>mode==='wide'||i!==2).map((x,i,a)=>`<span ${W(widths[i])}>${mode==='narrow'&&i===a.length-1?'':x}</span>`).join('');
    q('[data-rows]').innerHTML=LEGS.map(l=>{
      const[,m,dd]=l.d.split('-'),st=legStatus(l),cls=['s-ok','s-go','s-done'][st];
      const parts=[`${dd} ${T.mon[+m-1]}`,T.name[l.to],...(mode==='wide'?[T.by[l.by]]:[]),mode==='narrow'?'●':T.st[st]];
      const flaps=parts.map((x,i)=>grp(x,widths[i],i===parts.length-1?cls:'')).join('');
      const label=fill(H.row,{city:H.city[l.to],date:`${+dd} ${H.mon[+m-1].toLowerCase()}`,by:H.byText[l.by],st:H.stWord[st]});
      return slugs[l.to]?`<a class="brow" href="#${slugs[l.to]}" aria-label="${label}">${flaps}</a>`
        :`<div class="brow" role="img" aria-label="${label.split('. ')[0]}.">${flaps}</div>`;}).join('');
    const lines=countLines(L);
    q('[data-count]').innerHTML=lines.map(x=>`<div class="brow">${grp(x,total())}</div>`).join('')+`<span class="sr">${countLines(home).join(' ').toLowerCase()}</span>`;
    // the line under the board, always in the site's language
    const s=state,nx=LEGS.find(l=>dnum(l.d)>=s.today);
    let left=s.phase==='back'||!nx?H.done:fill(dnum(nx.d)===s.today?H.today:H.next,{b:`<b>${H.city[nx.to]}</b>`,by:H.byText[nx.by]});
    q('[data-next]').innerHTML=`<span>${left}</span><span>${s.day||H.dates}</span>`;
    const cells=[...root.querySelectorAll('.f')];
    cells.forEach(c=>{const r=c.closest('.brow'),rows=[...root.querySelectorAll('.brow')],row=rows.indexOf(r),col=[...r.querySelectorAll('.f')].indexOf(c);
      c.start=row*3+Math.floor(col/2);c.n=0;c.max=c.dataset.t===' '?0:2+(Math.random()*3|0);c.textContent=anim||held?' ':c.dataset.t;});
    clearInterval(timer);if(!anim||held)return;let step=0;
    timer=setInterval(()=>{step++;let busy=0;for(const c of cells){if(step<c.start){busy++;continue;}if(c.n>c.max)continue;busy++;c.n++;
      const v=c.n>c.max?c.dataset.t:ABC[Math.random()*ABC.length|0];if(c.textContent!==v){c.textContent=v;c.classList.remove('fl');void c.offsetWidth;c.classList.add('fl');}}
      if(!busy)clearInterval(timer);},85);
  }
  return{layout,render,
    set(st){state=st;},
    hold(){held=true;clearInterval(timer);render(false);},   // blank tiles, waiting for the opening flag to leave
    start(isStill){held=false;still=isStill;render(!still());},
    stop(){clearInterval(timer);}};
}

/* ---------- the landing: sky on top, board below, sized so both fit the screen ---------- */
window.TripLanding=(function(){
  const $=id=>document.getElementById(id),reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const home=window.TRIP_LANG==='en'?'en':'fr',T=B[home];
  const slugs={};(window.TRIP&&TRIP.cities||[]).forEach(c=>slugs[c.id]=c.slug);
  const land=$('landing'),wrap=$('ldsky'),head=$('ldhead'),panel=$('board');
  $('skycv').setAttribute('aria-label',T.sky);
  const G=.8,sky=makeSky($('skycv'),{ground:G,labels:'short',route:false,single:true,names:['hk','sz','gz','sh'].map(k=>T.name[k]),here:T.here,still:reduce,
    top:()=>head.getBoundingClientRect().bottom-wrap.getBoundingClientRect().top+4});
  const board=makeBoard(panel,slugs);
  let on=false,rz=0,st=null;
  // the towers get at least about a third of the screen; the board slides up over the water and takes the rest,
  // its letters shrinking if needed; on very short screens the page scrolls a little rather than squash the city
  function fit(){
    const vh=land.clientHeight,boardBox=$('ldboard'),gap=st&&st.city?48:34,ov=H=>Math.max(0,Math.round(H*(1-G)-gap));
    const headB=head.offsetHeight,Tmin=Math.max(130,Math.min(320,vh*(land.clientWidth>=640?.24:.4))),minSky=Math.ceil((headB+Tmin+30)/G);
    let c=board.layout(26);board.render(false);
    while(minSky-ov(minSky)+boardBox.offsetHeight>vh&&c>15){const n=board.layout(c-1);if(n>=c)break;c=n;board.render(false);}
    const H=Math.round(Math.max(minSky,Math.min(vh*.66,700,(vh-boardBox.offsetHeight-gap)/G)));
    wrap.style.height=H+'px';land.style.setProperty('--ov',ov(H)+'px');
  }
  function status(s){const first=!st,changed=!st||st.today!==s.today||st.text!==s.text,refit=!!(st&&st.city)!==!!s.city;st=s;board.set(s);sky.now=s.city||null;
    if(on&&changed){if(refit||first){fit();sky.resize();}board.render(first&&!reduce());}}
  // behind the opening flag nothing runs; the city lights up as the flag is pulled away,
  // and the letters only start to flip once the flag has completely gone
  function start(){on=true;
    if(window.TripSplash&&TripSplash.active){board.hold();fit();
      TripSplash.onReveal(()=>{if(!on)return;fit();sky.start();land.classList.remove('intro');void land.offsetWidth;land.classList.add('intro');});
      TripSplash.onDone(()=>{if(on)board.start(reduce);});}
    else{fit();sky.start();board.start(reduce);}}
  function stop(){on=false;sky.stop();board.stop();}
  addEventListener('resize',()=>{if(!on)return;clearTimeout(rz);rz=setTimeout(()=>{fit();sky.resize();board.render(false);},150);});
  if(document.fonts)document.fonts.ready.then(()=>{if(on){fit();sky.resize();board.render(false);}});
  return{start,stop,status,refresh(){if(on)board.render(false);}};
})();
})();
