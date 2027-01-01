import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {jiogharMobileApi} from '../../shared/api/jiogharApi';
import {useMobileSession} from '../../shared/auth/mobileAuth';
export function useFavorites(){
 const session=useMobileSession();const userId=session.user?.userId;const client=useQueryClient();
 const key=['private-favorites',userId] as const;
 const list=useQuery({queryKey:key,queryFn:jiogharMobileApi.favorites,enabled:!!userId,retry:false,gcTime:0,refetchOnMount:'always'});
 const mutation=useMutation({mutationFn:({id,remove}:{id:string;remove:boolean;owner:string})=>remove?jiogharMobileApi.removeFavorite(id):jiogharMobileApi.saveFavorite(id),onSuccess:(_,variables)=>client.invalidateQueries({queryKey:['private-favorites',variables.owner]})});
 const rows=userId&&!list.isError?list.data??[]:[];
 const has=(id:string)=>rows.some(x=>x.listingId===id);
 const ready=!!userId&&list.isSuccess&&!list.isFetching&&!mutation.isPending&&!mutation.isError;
 return {userId,rows,has,ready,loading:!!userId&&(list.isPending||list.isFetching),busy:mutation.isPending,error:!!userId&&(list.isError||mutation.isError),refresh:()=>{mutation.reset();void list.refetch();},toggle:(id:string)=>{if(ready&&userId)mutation.mutate({id,remove:has(id),owner:userId});}};
}
