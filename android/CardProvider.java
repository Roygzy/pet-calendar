// SPDX-License-Identifier: AGPL-3.0-only
package org.petcalendar.community;

import android.content.*;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;
import java.util.UUID;

// Non-exported, temporary, read-only JPEGs. No journal or full private file paths.
public final class CardProvider extends ContentProvider {
    static final String AUTH="org.petcalendar.community.cards";
    static final long DAY=86400000L;
    static File directory(Context c){return new File(c.getCacheDir(),"cards");}
    static Uri publish(Context c,byte[] bytes) throws IOException {
        if(bytes.length<3 || bytes.length>2000000 || bytes[0]!=(byte)255 || bytes[1]!=(byte)216) throw new IOException();
        File dir=directory(c);
        if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException();
        File[] old=dir.listFiles();
        if(old!=null)for(File f:old)if(f.lastModified()<System.currentTimeMillis()-DAY)f.delete();
        File card=new File(dir,UUID.randomUUID().toString()+".jpg");
        try(FileOutputStream out=new FileOutputStream(card)){out.write(bytes);}
        return new Uri.Builder().scheme("content").authority(AUTH).appendPath(card.getName()).build();
    }
    private File lookup(Uri uri){
        String name=uri.getLastPathSegment();
        if(!AUTH.equals(uri.getAuthority()) || uri.getPathSegments().size()!=1 || name==null ||
           !name.matches("[a-f0-9-]{36}\\.jpg"))return null;
        File f=new File(directory(getContext()),name);
        return f.isFile()&&f.lastModified()>=System.currentTimeMillis()-DAY?f:null;
    }
    @Override public boolean onCreate(){return true;}
    @Override public String getType(Uri uri){return "image/jpeg";}
    @Override public Cursor query(Uri uri,String[] projection,String selection,String[] args,String sort){
        File f=lookup(uri);
        if(f==null)return null;
        if(projection==null)projection=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
        MatrixCursor c=new MatrixCursor(projection);
        MatrixCursor.RowBuilder row=c.newRow();
        for(String key:projection){
            if(OpenableColumns.DISPLAY_NAME.equals(key))row.add("PetCalendar.jpg");
            else if(OpenableColumns.SIZE.equals(key))row.add(f.length());
            else row.add(null);
        }
        return c;
    }
    @Override public ParcelFileDescriptor openFile(Uri uri,String mode)throws FileNotFoundException{
        File f=lookup(uri);
        if(f==null || !"r".equals(mode))throw new FileNotFoundException();
        return ParcelFileDescriptor.open(f,ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
    @Override public int update(Uri u,ContentValues v,String w,String[] a){throw new UnsupportedOperationException();}
    @Override public int delete(Uri u,String w,String[] a){throw new UnsupportedOperationException();}
}
